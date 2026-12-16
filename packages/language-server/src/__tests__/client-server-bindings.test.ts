import assert from "assert";
import fs from "fs";
import path from "path";
import { CancellationToken } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";

// A `client` or `server` binding is several symbols to TypeScript: its
// declaration, the template's shadows of it and the reads through the view of
// it in module code. Each feature should treat them as the one binding.
describe("client and server bindings", () => {
  const file = path.join(
    __dirname,
    "fixtures",
    "script",
    "client-server-bindings",
    "index.marko",
  );
  const uri = URI.file(file).toString();
  const text = fs.readFileSync(file, "utf8");
  let doc: TextDocument;
  before(() => {
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version: 1, text },
    });
    doc = documents.get(uri)!;
  });
  after(() => documents.doClose({ textDocument: { uri } }));
  const at = (before: string, name: string) => {
    const offset = text.indexOf(before) + before.indexOf(name);
    const lines = text.slice(0, offset).split("\n");
    return { line: lines.length - 1, character: lines.at(-1)!.length };
  };
  const ranges = (locations: { range: { start: unknown } }[] | undefined) =>
    (locations || []).map(({ range }) => JSON.stringify(range.start)).sort();

  const reads = {
    declaration: at("server const db", "db"),
    module: at("static const label = fmt(1) + db", "db"),
    sameSide: at("server console.log(fmt(3), format(3), db", "db"),
    otherSide: at("client console.log(fmt(2), format(2), db", "db"),
    shorthand: at("{ db, fmt }", "db"),
    content: at("${db.name}", "db"),
    handler: at("fmt(count).length + db", "db"),
    script: at("lib.store.name);\n  db", "db"),
  };

  async function references(position: (typeof reads)[keyof typeof reads]) {
    return ranges(
      (await MarkoLanguageService.findReferences(
        doc,
        { textDocument: doc, position, context: { includeDeclaration: true } },
        CancellationToken.None,
      )) ?? undefined,
    );
  }

  it("finds the same references from each read", async () => {
    const expected = await references(reads.declaration);
    assert.ok(expected.length > 10, `expected many, got ${expected.length}`);
    for (const [name, position] of Object.entries(reads)) {
      assert.deepEqual(await references(position), expected, name);
    }
  });

  it("leaves a local of the same name out", async () => {
    const local = await references(at("const db = count", "db"));
    assert.equal(local.length, 2);
  });

  it("renames every read", async () => {
    for (const [name, position] of Object.entries(reads)) {
      const edit = await MarkoLanguageService.doRename(
        doc,
        { textDocument: doc, position, newName: "format2" },
        CancellationToken.None,
      );
      assert.deepEqual(
        ranges(edit?.changes?.[uri]),
        await references(reads.declaration),
        name,
      );
    }
  });

  it("goes to the declaration from each read", async () => {
    for (const [name, position] of Object.entries(reads)) {
      const def = await MarkoLanguageService.findDefinition(
        doc,
        { textDocument: doc, position },
        CancellationToken.None,
      );
      const links = [def].flat();
      assert.equal(links.length, 1, name);
      assert.deepEqual(
        (links[0] as { targetSelectionRange: { start: unknown } })
          .targetSelectionRange.start,
        reads.declaration,
        name,
      );
    }
  });

  it("hovers the declaration's own type on it", async () => {
    const hover = await MarkoLanguageService.doHover(
      doc,
      { textDocument: doc, position: reads.declaration },
      CancellationToken.None,
    );
    assert.match(
      JSON.stringify(hover?.contents),
      /const db: \{[^}]*name: string;[^}]*\}/,
    );
  });
});
