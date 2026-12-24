import assert from "assert";
import fs from "fs";
import path from "path";
import type { Location, LocationLink, Range } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import { TSServer } from "./util/ts-server";

// A `<style/styles>` block types `styles` as an object of its class and id
// names. TypeScript's language server, reading the template through the
// content mapper, links each name to the selectors defining it.
const FILE = path.join(
  __dirname,
  "fixtures",
  "script",
  "style-tag-var",
  "index.marko",
);
const code = fs.readFileSync(FILE, "utf-8");
const doc = TextDocument.create(URI.file(FILE).toString(), "marko", 1, code);
const usage = doc.positionAt(code.indexOf("class=styles.button") + 13);
const selector = doc.positionAt(code.indexOf(".button") + 1);
let tsServer: TSServer;

before(async () => {
  tsServer = await TSServer.start(path.join(__dirname, "../../../.."));
  tsServer.open(FILE, code);
});

after(() => tsServer.stop());

function overlaps(a: Range, b: Range) {
  const before = (x: Range["start"], y: Range["start"]) =>
    x.line < y.line || (x.line === y.line && x.character < y.character);
  return before(a.start, b.end) && before(b.start, a.end);
}

function assertNoOverlap(ranges: Range[]) {
  for (let i = 0; i < ranges.length; i++) {
    for (let j = i + 1; j < ranges.length; j++) {
      assert.ok(
        !overlaps(ranges[i], ranges[j]),
        `ranges should not overlap: ${JSON.stringify(ranges[i])} vs ${JSON.stringify(ranges[j])}`,
      );
    }
  }
}

function targetRanges(
  definition: (Location | LocationLink)[] | Location | null,
) {
  const links = Array.isArray(definition)
    ? definition
    : definition
      ? [definition]
      : [];
  return links.map((link) =>
    "targetSelectionRange" in link ? link.targetSelectionRange : link.range,
  );
}

describe("style tag var (embedded css module)", () => {
  it("finds every selector and the usage from the usage", async () => {
    const references = (await tsServer.references(FILE, usage)) || [];
    // `.button`, `.button:hover` and `styles.button`.
    assert.equal(references.length, 3);
    assertNoOverlap(references.map((r) => r.range));
    for (const { range } of references) {
      assert.equal(doc.getText(range), "button");
    }
  });

  it("finds the usage from a selector", async () => {
    const references = await tsServer.references(FILE, selector);
    assert.ok(
      references?.some(({ range }) => range.start.line === usage.line),
      "expected the template usage",
    );
  });

  it("renames every selector and the usage from the usage", async () => {
    const edits =
      (await tsServer.rename(FILE, usage, "cta"))?.changes?.[doc.uri] || [];
    assert.equal(edits.length, 3);
    for (const edit of edits) assert.equal(edit.newText, "cta");
    // Overlapping edits would corrupt the document when applied.
    assertNoOverlap(edits.map((edit) => edit.range));
  });

  for (const [label, position] of Object.entries({ usage, selector })) {
    it(`prepares rename on the bare name from the ${label}`, async () => {
      const result = await tsServer.prepareRename(FILE, position);
      const range = result && ("range" in result ? result.range : result);
      assert.ok(range, "expected a prepareRename range");
      // The editor selects just `button`, so a new name never gains a dot.
      assert.equal(doc.getText(range), "button");
    });
  }

  it("navigates from the usage to the selectors", async () => {
    const ranges = targetRanges(await tsServer.definition(FILE, usage));
    assert.equal(ranges.length, 2);
    for (const range of ranges) {
      assert.notEqual(range.start.line, usage.line);
      assert.equal(doc.getText(range), "button");
    }
  });

  it("navigates from an id usage to its selector", async () => {
    const position = doc.positionAt(code.indexOf("id=styles.main") + 10);
    const ranges = targetRanges(await tsServer.definition(FILE, position));
    assert.equal(ranges.length, 1);
    assert.equal(
      ranges[0].start.line,
      doc.positionAt(code.indexOf("#main")).line,
    );
    assert.equal(doc.getText(ranges[0]), "main");
  });

  it("navigates to a name with a dash, and to a stylesheet", async () => {
    const file = path.join(FILE, "../../css-module/navigated.marko");
    const text = `import css from "./styles.module.css";
<style/styles>
  .a-b {}
</style>
<p class=[styles["a-b"], css.label]/>
`;
    const doc = TextDocument.create(
      URI.file(file).toString(),
      "marko",
      1,
      text,
    );
    tsServer.open(file, text);
    const read = async (offset: number) =>
      (await tsServer.definition(file, doc.positionAt(offset))) as Location[];
    assert.deepEqual(
      targetRanges(await read(text.indexOf("a-b", 80))).map((range) =>
        doc.getText(range),
      ),
      ["a-b"],
    );
    const [stylesheet] = await read(text.indexOf("css.label"));
    assert.match(
      "targetUri" in stylesheet ? String(stylesheet.targetUri) : stylesheet.uri,
      /styles\.module\.css$/,
    );
  });

  it("navigates the tag var to its declaration", async () => {
    const position = doc.positionAt(code.indexOf("id=styles") + 4);
    const ranges = targetRanges(await tsServer.definition(FILE, position));
    assert.equal(ranges.length, 1);
    assert.equal(doc.getText(ranges[0]), "styles");
    assert.equal(ranges[0].start.line, 0);
  });
});
