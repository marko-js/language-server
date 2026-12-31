import assert from "node:assert/strict";

import path from "path";
import {
  CancellationToken,
  DocumentSymbol,
  SymbolKind,
} from "vscode-languageserver";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";

describe("a document's outline", () => {
  it("nests its tags, named by their tag variables", async () => {
    const uri = URI.file(
      path.join(__dirname, "fixtures", "script", "__symbols.marko"),
    ).toString();
    const text = `<let/count: number = 0>
<const/{ label,
  size }=input>
<div>
  <span>\${count}</span>
  <input/élan>
</div>
<style>
  .box { color: red }
</style>
`;
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version: 1, text },
    });
    const doc = documents.get(uri)!;
    try {
      const show = (symbols: DocumentSymbol[]): unknown[] =>
        symbols.map(({ name, detail, kind, selectionRange, children }) => [
          detail ? `${name} (${detail})` : name,
          SymbolKind[kind] ??
            Object.entries(SymbolKind).find(([, value]) => value === kind)![0],
          doc.getText(selectionRange),
          ...(children?.length ? [show(children)] : []),
        ]);
      assert.deepEqual(
        show(
          (await MarkoLanguageService.findDocumentSymbols(
            doc,
            { textDocument: { uri } },
            CancellationToken.None,
          )) || [],
        ),
        [
          ["count (let)", "Variable", "count: number"],
          ["{ label, size } (const)", "Variable", "{ label,\n  size }"],
          [
            "div",
            "Property",
            "div",
            [
              ["span", "Property", "span"],
              ["élan (input)", "Variable", "élan"],
            ],
          ],
          ["style", "Property", "style"],
          [".box", "Class", ".box"],
        ],
      );
    } finally {
      documents.doClose({ textDocument: { uri } });
    }
  });

  it("names an attribute tag as it is written", async () => {
    const uri = URI.file(
      path.join(__dirname, "fixtures", "script", "__attr-tags.marko"),
    ).toString();
    documents.doOpen({
      textDocument: {
        uri,
        languageId: "marko",
        version: 1,
        text: `<field>
  <@prefix-icon>
    <@label>a</@label>
  </@prefix-icon>
</field>
`,
      },
    });
    try {
      const names = (symbols: DocumentSymbol[] = []): unknown[] =>
        symbols.map(({ name, children }) => [name, ...names(children)]);
      assert.deepEqual(
        names(
          (await MarkoLanguageService.findDocumentSymbols(
            documents.get(uri)!,
            { textDocument: { uri } },
            CancellationToken.None,
          )) as DocumentSymbol[],
        ),
        [["field", ["@prefix-icon", ["@label"]]]],
      );
    } finally {
      documents.doClose({ textDocument: { uri } });
    }
  });

  it("ends a tag that is not closed yet with the document", async () => {
    const uri = URI.file(
      path.join(__dirname, "fixtures", "script", "__unclosed.marko"),
    ).toString();
    const text = "<div>\n  <p";
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version: 1, text },
    });
    const doc = documents.get(uri)!;
    try {
      const [div] = (await MarkoLanguageService.findDocumentSymbols(
        doc,
        { textDocument: { uri } },
        CancellationToken.None,
      )) as DocumentSymbol[];
      for (const symbol of [div, div.children![0]]) {
        // What VS Code checks: it fails on a symbol that is not one.
        assert.ok(DocumentSymbol.is(symbol));
        assert.equal(doc.offsetAt(symbol.range.end), text.length);
      }
    } finally {
      documents.doClose({ textDocument: { uri } });
    }
  });
});
