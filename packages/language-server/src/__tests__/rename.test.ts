import assert from "assert";
import path from "path";
import { CancellationToken } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";
import { TSServer } from "./util/ts-server";

// Each `^` is where the name being renamed is written: a rename to `y` from any
// of them edits all of them, to the second text.
const cases: Record<string, [marked: string, renamed: string]> = {
  "a tag variable": [
    "<let/^x=1/>\n<p>${^x}</p>\n",
    "<let/y=1/>\n<p>${y}</p>\n",
  ],
  "a tag variable in a tag": [
    "<div>\n<let/^x=1/>\n<p>${^x}</p>\n</div>\n",
    "<div>\n<let/y=1/>\n<p>${y}</p>\n</div>\n",
  ],
  "a tag variable in control flow": [
    "<for|i| of=[1]>\n<const/^x=i/>\n<p>${^x}</p>\n</for>\n",
    "<for|i| of=[1]>\n<const/y=i/>\n<p>${y}</p>\n</for>\n",
  ],
  "a tag variable from a pattern": [
    "<const/{ ^user }={ user: 1 }/>\n<p>${^user}</p>\n",
    "<const/{ user: y }={ user: 1 }/>\n<p>${y}</p>\n",
  ],
  "a tag variable from a pattern in a tag": [
    "<div>\n<const/{ ^user }={ user: 1 }/>\n<p>${^user}</p>\n</div>\n",
    "<div>\n<const/{ user: y }={ user: 1 }/>\n<p>${y}</p>\n</div>\n",
  ],
  "a class": [
    "<style/styles>\n.^a {}\n.^a:hover {}\n</style>\n<p class=styles.^a/>\n",
    "<style/styles>\n.y {}\n.y:hover {}\n</style>\n<p class=styles.y/>\n",
  ],
  "a class with a dash": [
    '<style/styles>\n.^a-b {}\n.^a-b:hover {}\n</style>\n<p class=styles["^a-b"]/>\n',
    '<style/styles>\n.y {}\n.y:hover {}\n</style>\n<p class=styles["y"]/>\n',
  ],
};
const FILE = path.join(__dirname, "fixtures/script/renamed.marko");
let tsServer: TSServer;

before(async () => {
  tsServer = await TSServer.start(path.join(__dirname, "../../../.."));
});

after(() => tsServer.stop());

describe("rename", () => {
  for (const [i, [name, [marked, renamed]]] of Object.entries(
    cases,
  ).entries()) {
    const file = FILE.replace(".marko", `${i}.marko`);
    const parts = marked.split("^");
    const text = parts.join("");
    const doc = TextDocument.create(
      URI.file(file).toString(),
      "marko",
      1,
      text,
    );
    let offset = 0;
    const offsets = parts.slice(0, -1).map((part) => (offset += part.length));

    for (const [use, offset] of offsets.entries()) {
      it(`renames ${name} from place ${use + 1}`, async () => {
        const position = doc.positionAt(offset);
        tsServer.open(file, text);
        const { changes } = (await tsServer.rename(file, position, "y")) || {};
        assert.equal(
          TextDocument.applyEdits(doc, changes?.[doc.uri] || []),
          renamed,
        );

        // Marko's own server leaves what TypeScript renames to it.
        documents.doOpen({
          textDocument: { uri: doc.uri, languageId: "marko", version: 1, text },
        });
        const params = { textDocument: doc, position, newName: "y" };
        const opened = documents.get(doc.uri)!;
        const { None } = CancellationToken;
        for (const own of [
          await MarkoLanguageService.prepareRename(opened, params, None),
          await MarkoLanguageService.doRename(opened, params, None),
        ])
          assert.ok(!own, JSON.stringify(own));
      });
    }
  }

  it("leaves a global class to Marko's own server", async () => {
    const text = "<style/styles>\n:global(.a) {}\n.a:hover {}\n</style>\n";
    const doc = TextDocument.create(
      URI.file(FILE).toString(),
      "marko",
      1,
      text,
    );
    documents.doOpen({
      textDocument: { uri: doc.uri, languageId: "marko", version: 1, text },
    });
    const [local, global] = await Promise.all(
      [text.lastIndexOf("a"), text.indexOf(".a") + 1].map((offset) =>
        MarkoLanguageService.prepareRename(
          documents.get(doc.uri)!,
          { textDocument: doc, position: doc.positionAt(offset) },
          CancellationToken.None,
        ),
      ),
    );
    assert.ok(global && !local);
  });

  it("offers an attribute's name without quotes", async () => {
    const file = FILE.replace(".marko", "-attr.marko");
    const text = "export interface Input { size?: number }\n<self size=1/>\n";
    const doc = TextDocument.create(
      URI.file(file).toString(),
      "marko",
      1,
      text,
    );
    tsServer.open(file, text);
    const position = doc.positionAt(text.indexOf("size=1"));
    const result = await tsServer.prepareRename(file, position);
    if (result && "placeholder" in result)
      assert.equal(result.placeholder, "size");
    else assert.fail(JSON.stringify(result));
  });
});
