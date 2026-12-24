import assert from "node:assert/strict";

import path from "path";
import { CancellationToken, type TextEdit } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";
import { TSServer } from "./util/ts-server";

// A fixture that ships a discoverable `components/TestTagA.marko`.
const FIXTURE_DIR = path.join(
  __dirname,
  "fixtures",
  "script",
  "prefer-local-identifier-tag-name",
);
let runId = 0;

/** Runs `complete` with the caret at the `|` in `code`. */
async function atCaret<T>(
  code: string,
  complete: (doc: TextDocument, offset: number) => Promise<T>,
) {
  const uri = URI.file(
    path.join(FIXTURE_DIR, `__empty-${runId++}.marko`),
  ).toString();
  const offset = code.indexOf("|");
  const text = code.replace("|", "");
  documents.doOpen({
    textDocument: { uri, languageId: "marko", version: 1, text },
  });
  try {
    return await complete(documents.get(uri)!, offset);
  } finally {
    documents.doClose({ textDocument: { uri } });
  }
}

describe("completion with nothing typed yet", () => {
  const completeTag = (code: string) =>
    atCaret(code, async (doc, offset) => {
      const result = await MarkoLanguageService.doComplete(
        doc,
        {
          textDocument: { uri: doc.uri },
          position: doc.positionAt(offset),
        },
        CancellationToken.None,
      );
      const items = Array.isArray(result) ? result : result?.items || [];
      const item = items.find(({ label }) => label === "TestTagA");
      return item && TextDocument.applyEdits(doc, [item.textEdit as TextEdit]);
    });

  it("lists the tags after a `<`", async () => {
    assert.equal(await completeTag("<|"), "<TestTagA");
    assert.equal(await completeTag("<|\n<b/>\n"), "<TestTagA\n<b/>\n");
    assert.equal(await completeTag("<div>\n  <|"), "<div>\n  <TestTagA");
    assert.equal(
      await completeTag("<div>a <|</div>\n"),
      "<div>a <TestTagA</div>\n",
    );
  });

  it("lists them after content the document ends with", async () => {
    assert.equal(await completeTag("<div><|"), "<div><TestTagA");
    assert.equal(await completeTag("<span/><|"), "<span/><TestTagA");
    assert.equal(await completeTag("<b>a</b> <|"), "<b>a</b> <TestTagA");
    assert.equal(await completeTag("<div>a <|"), "<div>a <TestTagA");
    assert.equal(await completeTag("<div>${a}<|"), "<div>${a}<TestTagA");
    assert.equal(await completeTag("div -- a <|"), "div -- a <TestTagA");
  });

  it("does not list them in a closing tag or a comment", async () => {
    assert.equal(await completeTag("<div><|/div>"), undefined);
    assert.equal(await completeTag("<div>a <|/div>"), undefined);
    assert.equal(await completeTag("<div><|!-- a -->"), undefined);
  });

  it("does not take a less than operator for one", async () => {
    assert.equal(await completeTag("<if=a <|"), undefined);
    assert.equal(await completeTag("<div a=1 <|"), undefined);
    assert.equal(await completeTag("<b/><!-- a <|"), undefined);
    assert.equal(await completeTag("<textarea><|"), undefined);
    assert.equal(await completeTag("<script>a <| b</script>\n"), undefined);
    assert.equal(await completeTag("<const/x=a <|"), undefined);
    assert.equal(await completeTag("<if=(a <| b)>c</if>\n"), undefined);
    assert.equal(await completeTag("$ a <| b;\n"), undefined);
  });

  describe("of an attribute", () => {
    let tsServer: TSServer;
    before(async () => {
      tsServer = await TSServer.start(path.join(__dirname, "../../../.."));
    });
    after(() => tsServer.stop());

    // Of a file on disk, which the project has.
    const file = path.join(FIXTURE_DIR, "index.marko");
    const completeAttr = async (code: string) => {
      const offset = code.indexOf("^");
      const text = code.replace("^", "");
      tsServer.open(file, text);
      try {
        const items = await tsServer.completions(
          file,
          TextDocument.create(file, "marko", 1, text).positionAt(offset),
        );
        return items.map(({ label }) => label);
      } finally {
        tsServer.close(file);
      }
    };

    it("lists what the tag takes and has not been given", async () => {
      const card =
        "<define/Card|input: { heading: string; size?: number }|>a</define>\n";
      for (const code of [
        "<Card ^/>\n",
        "<Card\n  ^\n/>\n",
        "<Card ^></Card>\n",
        "Card ^\n",
      ]) {
        assert.deepEqual(
          await completeAttr(card + code),
          ["heading", "size?"],
          code,
        );
      }
      assert.deepEqual(await completeAttr(`${card}<Card heading="a" ^/>\n`), [
        "size?",
      ]);
      assert.deepEqual(await completeAttr(`${card}<Card ^  heading="a"/>\n`), [
        "size?",
      ]);
      assert.deepEqual(await completeAttr(`${card}<Card heading= ^/>\n`), []);
      assert.ok((await completeAttr("<div ^></div>\n")).includes("class?"));
    });

    it("lists what it takes beside a type parameter's value", async () => {
      const input = `export interface Input<T extends { id: number }> {
  data: T;
  card: Marko.Template<T & { heading: string; size?: number }>;
}
`;
      for (const code of [
        "<${input.card} ^/>\n",
        "<${input.card} ...input.data ^/>\n",
        "<${input.card} ...input.data si^/>\n",
      ]) {
        assert.deepEqual(
          (await completeAttr(input + code)).sort(),
          ["heading", "id", "size?"],
          code,
        );
      }
    });
  });
});
