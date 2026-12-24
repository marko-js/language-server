import assert from "node:assert/strict";

import fs from "fs";
import os from "os";
import path from "path";
import { URI } from "vscode-uri";

import * as documents from "../utils/text-documents";

describe("closed documents", () => {
  let dir: string;
  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-closed-"));
  });
  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const open = (uri: string, version: number, text: string) => {
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version, text },
    });
    return documents.get(uri)!;
  };

  it("keeps a file closed as saved", () => {
    const file = path.join(dir, "index.marko");
    const uri = URI.file(file).toString();
    fs.writeFileSync(file, "<div/>\n");
    const doc = open(uri, 1, "<div/>\n");
    documents.doClose({ textDocument: { uri } });
    assert.equal(documents.get(uri), doc);
  });

  it("reads a file closed with edits never saved from disk again", () => {
    const file = path.join(dir, "index.marko");
    const uri = URI.file(file).toString();
    fs.writeFileSync(file, "<div/>\n");
    open(uri, 1, "<div/>\n");
    documents.doChange({
      textDocument: { uri, version: 2 },
      contentChanges: [{ text: "<span/>\n" }],
    });
    const changed: (string | undefined)[] = [];
    documents.onFileChange((doc) => changed.push(doc?.uri));
    documents.doClose({ textDocument: { uri } });
    // Those reading it hear it changed, and get it as it is on disk.
    assert.deepEqual(changed, [uri]);
    assert.equal(documents.get(uri)!.getText(), "<div/>\n");
  });
});
