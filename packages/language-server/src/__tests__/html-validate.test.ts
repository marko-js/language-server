import "../utils/project-defaults";

import assert from "node:assert/strict";

import axe from "axe-core";
import path from "path";
import { URI } from "vscode-uri";

import { documents } from "../service";
import HtmlPlugin from "../service/html";
import { clearMarkoCacheForFile } from "../utils/file";

// Every open document is validated again when anything changes.
describe("a document's accessibility", () => {
  const uri = URI.file(path.join(__dirname, "fixtures/page.marko")).toString();
  const { run } = axe;
  let runs = 0;
  before(() => {
    axe.run = ((...args: Parameters<typeof run>) => {
      runs++;
      return run(...args);
    }) as typeof run;
  });
  after(() => {
    axe.run = run;
  });
  afterEach(() => {
    documents.doClose({ textDocument: { uri } });
  });

  it("is checked again only once its text changes", async () => {
    documents.doOpen({
      textDocument: {
        uri,
        languageId: "marko",
        version: 1,
        text: '<img src="./cat.png">\n',
      },
    });
    const doc = documents.get(uri)!;
    const missingAlt = await HtmlPlugin.doValidate!(doc);
    assert.equal(missingAlt?.[0].source, "axe-core");
    assert.equal(missingAlt[0].code, "image-alt");
    assert.match(missingAlt[0].codeDescription!.href, /\/image-alt\b/);
    assert.deepEqual(await HtmlPlugin.doValidate!(doc), missingAlt);
    assert.equal(runs, 1);

    documents.doChange({
      textDocument: { uri, version: 2 },
      contentChanges: [{ text: '<img src="./cat.png" alt="A cat">\n' }],
    });
    // As the server does for a document that changed.
    clearMarkoCacheForFile(doc);
    assert.deepEqual(await HtmlPlugin.doValidate!(doc), []);
    assert.equal(runs, 2);
  });

  it("keeps validating after an accessibility check fails", async () => {
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version: 1, text: "<div/>" },
    });
    const doc = documents.get(uri)!;
    const original = axe.run;
    axe.run = () => {
      throw new Error("axe failed");
    };
    try {
      await assert.rejects(
        async () => HtmlPlugin.doValidate!(doc),
        /axe failed/,
      );
    } finally {
      axe.run = original;
    }
    assert.deepEqual(await HtmlPlugin.doValidate!(doc), []);

    documents.doChange({
      textDocument: { uri, version: 2 },
      contentChanges: [{ text: "<span/>" }],
    });
    clearMarkoCacheForFile(doc);
    assert.deepEqual(await HtmlPlugin.doValidate!(doc), []);
  });
});
