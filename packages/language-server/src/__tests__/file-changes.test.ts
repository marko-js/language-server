import "../utils/project-defaults";

import assert from "node:assert/strict";

import fs from "fs";
import os from "os";
import path from "path";
import { FileChangeType } from "vscode-languageserver";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";
import { getMarkoFile, type MarkoFile, processDoc } from "../utils/file";
import { createProjectWatches, reportFileChanges } from "../utils/file-changes";

// The compiler reads a template's tags from disk and keeps what it read, so a
// document's diagnostics follow the files it depends on only when their
// changes are reported.
describe("files changed on disk", () => {
  let dir: string;
  const file = (name: string) => path.join(dir, name);
  const write = (name: string, text: string) => {
    fs.mkdirSync(path.dirname(file(name)), { recursive: true });
    fs.writeFileSync(file(name), text);
  };
  const report = (name: string, type: FileChangeType) =>
    reportFileChanges([{ uri: URI.file(file(name)).toString(), type }]);
  const open = (text: string) => {
    const uri = URI.file(file("page.marko")).toString();
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version: 1, text },
    });
    return uri;
  };
  const problems = async (uri: string) =>
    ((await MarkoLanguageService.doValidate(documents.get(uri)!)) || [])
      .filter((diagnostic) => diagnostic.source === "marko")
      .map((diagnostic) => diagnostic.message);

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(__dirname, "fixtures", "__changes-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("updates a taglib import without editing or reparsing its open document", () => {
    write("package.json", "{}");
    write("marko.json", '{"taglib-imports":["./extra.json"]}');
    write("first.marko", "<div/>");
    write("second.marko", "<span/>");
    const uri = open("<test-tag/>");
    const doc = documents.get(uri)!;
    const watches = createProjectWatches();
    const template = (file: MarkoFile) => file.lookup.get("test-tag")?.template;
    const parsed = getMarkoFile(doc).parsed;
    assert.ok(watches.update([doc])!.has(file("extra.json")));
    assert.ok(watches.installs.has(file("npm-shrinkwrap.json")));
    assert.ok(watches.installs.has(file("node_modules/.pnpm/lock.yaml")));
    assert.equal(watches.update([doc]), undefined);
    write("extra.json", '{"<test-tag>":{"template":"./first.marko"}}');
    report("extra.json", FileChangeType.Created);
    assert.equal(processDoc(doc, template), file("first.marko"));
    assert.ok(watches.update([doc])!.has(file("extra.json")));

    write("extra.json", '{"<test-tag>":{"template":"./second.marko"}}');
    report("extra.json", FileChangeType.Changed);
    assert.equal(processDoc(doc, template), file("second.marko"));
    assert.equal(getMarkoFile(doc).parsed, parsed);
    documents.doClose({ textDocument: { uri } });
    assert.equal(watches.update([])!.size, 0);
  });

  it("follows a tag as its template comes, changes and goes", async () => {
    const uri = open("<late-tag/value/>\n<div>${value}</div>\n");
    assert.match((await problems(uri))[0], /Unable to find entry point/);

    write("tags/late-tag.marko", "<div/>\n");
    report("tags/late-tag.marko", FileChangeType.Created);
    assert.match((await problems(uri))[0], /does not \[`<return>`\]/);

    write("tags/late-tag.marko", "<return=1/>\n");
    report("tags/late-tag.marko", FileChangeType.Changed);
    assert.deepEqual(await problems(uri), []);

    fs.rmSync(file("tags/late-tag.marko"));
    report("tags/late-tag.marko", FileChangeType.Deleted);
    assert.match((await problems(uri))[0], /Unable to find entry point/);
    documents.doClose({ textDocument: { uri } });
  });

  it("places a problem in a template it uses at its start, naming the file", async () => {
    // A template that does not parse fails whatever uses it.
    write("tags/child.marko", "<div>\n  <span>\n</div>\n");
    const uri = open("\n<child/>\n");
    const [diagnostic, ...rest] =
      (await MarkoLanguageService.doValidate(documents.get(uri)!)) || [];
    assert.deepEqual(rest, []);
    const [related, ...others] = diagnostic.relatedInformation!;
    assert.deepEqual(others, []);
    assert.equal(
      diagnostic.message,
      `${related.message} (${path.join("tags", "child.marko")})`,
    );
    assert.deepEqual(diagnostic.range.start, { line: 0, character: 0 });
    assert.equal(
      related.location.uri,
      URI.file(file("tags/child.marko")).toString(),
    );
    assert.equal(related.location.range.start.line, 2);
    documents.doClose({ textDocument: { uri } });
  });

  it("finds the tags a document can use again once they change", async () => {
    write("marko.json", '{"<first>":{}}');
    const uri = open("<div/>\n");
    const tags = () =>
      ["first", "second", "late-tag"].filter((name) =>
        getMarkoFile(documents.get(uri)!).lookup.get(name),
      );
    assert.deepEqual(tags(), ["first"]);

    write("marko.json", '{"<second>":{}}');
    report("marko.json", FileChangeType.Changed);
    assert.deepEqual(tags(), ["second"]);

    write("tags/late-tag.marko", "<div/>\n");
    report("tags/late-tag.marko", FileChangeType.Created);
    assert.deepEqual(tags(), ["second", "late-tag"]);
    documents.doClose({ textDocument: { uri } });
  });

  it("starts over once the setup of a project changes", async () => {
    // Outside any install, where the bundled compiler is used.
    fs.rmSync(dir, { recursive: true, force: true });
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-changes-"));
    write("package.json", "{}");
    // An install brings files no watcher reports: each package manager's lockfile tells of one.
    for (const [i, lockFile] of [
      "package-lock.json",
      "npm-shrinkwrap.json",
      "pnpm-lock.yaml",
      "yarn.lock",
      "bun.lock",
      "bun.lockb",
    ].entries()) {
      const uri = open(`<tag-${i}/value/>\n<div>\${value}</div>\n`);
      assert.match((await problems(uri))[0], /Unable to find entry point/);
      write(`tags/tag-${i}.marko`, "<return=1/>\n");
      report(lockFile, FileChangeType.Changed);
      assert.deepEqual(await problems(uri), [], lockFile);
      documents.doClose({ textDocument: { uri } });
    }
  });

  it("reads a tag's definition again once its config changes", async () => {
    write("tags/card/index.marko", "<div/>\n");
    const uri = open("<card/>\n");
    assert.deepEqual(await problems(uri), []);

    write("tags/card/marko-tag.json", '{"template":"./missing.marko"}');
    report("tags/card/marko-tag.json", FileChangeType.Created);
    assert.match((await problems(uri))[0], /missing\.marko/);
    documents.doClose({ textDocument: { uri } });
  });
});
