import "../utils/project-defaults";

import assert from "node:assert/strict";

import fs from "fs";
import os from "os";
import path from "path";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";

// A compiler from before `@marko/compiler/project` cannot answer for its project.
describe("a project with an older compiler", () => {
  let dir: string;
  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-old-compiler-"));
    const files = {
      // Its exports, as a real one's, keep a missing entry from resolving elsewhere.
      "node_modules/@marko/compiler/package.json": JSON.stringify({
        name: "@marko/compiler",
        version: "5.39.0",
        exports: {
          "./config": "./config.js",
          "./package.json": "./package.json",
        },
      }),
      "node_modules/@marko/compiler/config.js":
        'exports.translator = "marko/translator";',
      "node_modules/marko/package.json": '{"name":"marko","version":"5.37.0"}',
      "node_modules/marko/translator/index.js": "",
    };
    for (const [name, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      fs.writeFileSync(path.join(dir, name), text);
    }
  });
  after(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("says on the document which packages to update", async () => {
    const uri = URI.file(path.join(dir, "page.marko")).toString();
    documents.doOpen({
      textDocument: {
        uri,
        languageId: "marko",
        version: 1,
        text: "<style>\n  div { color: red }\n</style>\n<div/>\n",
      },
    });
    const problems = (
      (await MarkoLanguageService.doValidate(documents.get(uri)!)) || []
    ).filter((diagnostic) => diagnostic.source === "marko");
    assert.equal(problems.length, 1);
    assert.match(
      problems[0].message,
      /Update marko and @marko\/compiler together/,
    );
    // The same message reaches people through TypeScript, which is not this server.
    assert.doesNotMatch(problems[0].message, /TypeScript/);
    documents.doClose({ textDocument: { uri } });
  });
});
