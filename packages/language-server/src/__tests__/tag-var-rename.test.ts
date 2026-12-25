import assert from "assert";
import fs from "fs";
import path from "path";
import type { Location, LocationLink } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import { TSServer } from "./util/ts-server";

// An assignment to a tag variable is checked as one to its change handler,
// which is not the variable: TypeScript has to be told that it names it too.
const FILE = path.join(
  __dirname,
  "fixtures",
  "script",
  "tag-var-mutation-patterns",
  "index.marko",
);
const code = fs.readFileSync(FILE, "utf-8");
const doc = TextDocument.create(URI.file(FILE).toString(), "marko", 1, code);
const shorthand = code.indexOf("x, y =");
const offsets = [
  code.indexOf("x=1"),
  code.indexOf("x] ="),
  code.indexOf("x } ="),
  shorthand,
  code.indexOf("x = 5"),
  code.indexOf("x of"),
  code.indexOf("x);\n  }"),
];
const byNumber = (a: number, b: number) => a - b;
let tsServer: TSServer;

before(async () => {
  tsServer = await TSServer.start(path.join(__dirname, "../../../.."));
  tsServer.open(FILE, code);
});

after(() => tsServer.stop());

describe("mutated tag var", () => {
  for (const [i, offset] of offsets.entries()) {
    const position = doc.positionAt(offset);
    it(`renames it from ${i ? `use ${i}` : "its declaration"}`, async () => {
      assert.ok(await tsServer.prepareRename(FILE, position));
      const { changes } = (await tsServer.rename(FILE, position, "y2")) || {};
      const edits = changes?.[doc.uri] || [];
      assert.deepEqual(
        edits.map(({ range }) => doc.offsetAt(range.start)).sort(byNumber),
        offsets,
      );
      for (const { range, newText } of edits) {
        assert.equal(doc.getText(range), "x");
        assert.equal(
          newText,
          doc.offsetAt(range.start) === shorthand ? "x: y2" : "y2",
        );
      }
    });

    it(`finds it from ${i ? `use ${i}` : "its declaration"}`, async () => {
      const found = [
        await tsServer.references(FILE, position),
        await tsServer.documentHighlights(FILE, position),
      ];
      for (const ranges of found) {
        assert.deepEqual(
          ranges?.map(({ range }) => doc.offsetAt(range.start)).sort(byNumber),
          offsets,
        );
      }

      const [definition] = (await tsServer.definition(FILE, position)) as (
        Location | LocationLink
      )[];
      const range =
        "range" in definition
          ? definition.range
          : definition.targetSelectionRange;
      assert.equal(doc.offsetAt(range.start), offsets[0]);
    });
  }
});
