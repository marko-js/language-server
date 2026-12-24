import { getTemplatesChangedFile } from "@marko/language-tools";
import assert from "assert";
import fs from "fs";
import path from "path";
import { FileChangeType } from "vscode-languageserver";
import { URI } from "vscode-uri";

import { notifyTemplatesChanged } from "../utils/templates-changed";
import { TSServer } from "./util/ts-server";

// A template's script depends on the tags it can discover, which TypeScript
// cannot watch for; the Marko language server tells it when templates come
// and go.
describe("templates added to a project", () => {
  let dir: string;
  let tsServer: TSServer;
  // A project of its own, which sees the tags above it too.
  const nested = () => path.join(dir, "app");
  const templates = () => [
    path.join(dir, "index.marko"),
    path.join(nested(), "index.marko"),
  ];

  before(async function () {
    this.timeout(30000);
    dir = fs.mkdtempSync(path.join(__dirname, "fixtures", "script", "__tags-"));
    fs.mkdirSync(nested());
    fs.writeFileSync(
      path.join(nested(), "tsconfig.json"),
      JSON.stringify({
        contentMappers: [
          { package: "@marko/language-tools", extensions: [".marko"] },
        ],
        compilerOptions: { strict: true, noEmit: true },
      }),
    );
    for (const file of templates()) {
      fs.writeFileSync(file, "<new-tag name=1/>\n");
    }
    tsServer = await TSServer.start(path.join(__dirname, "../../../.."));
  });

  after(async () => {
    await tsServer.stop();
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(path.join(__dirname, "fixtures/node_modules"), {
      recursive: true,
      force: true,
    });
  });

  it("types a tag added after its use was checked", async function () {
    this.timeout(30000);
    for (const file of templates()) {
      tsServer.open(file, fs.readFileSync(file, "utf-8"));
      const before = await tsServer.diagnostics(file);
      assert.ok(!before.some((d) => /assignable/.test(d.message)));
    }

    // What the editor reports for the files it watches for each server: the
    // tag, and the files the content mapper watches that the server changed.
    const sentinels = [path.join(__dirname, "fixtures"), nested()].map(
      getTemplatesChangedFile,
    );
    for (const file of sentinels) fs.rmSync(file, { force: true });

    const tagFile = path.join(dir, "tags/new-tag.marko");
    fs.mkdirSync(path.dirname(tagFile));
    fs.writeFileSync(
      tagFile,
      "export interface Input {\n  name: string;\n}\n\n<div>${input.name}</div>\n",
    );
    notifyTemplatesChanged({
      changes: [
        { uri: URI.file(tagFile).toString(), type: FileChangeType.Created },
      ],
    });
    tsServer.changedFiles([
      { fileName: tagFile, type: FileChangeType.Created },
      ...sentinels
        .filter((file) => fs.existsSync(file))
        .map((fileName) => ({ fileName, type: FileChangeType.Created })),
    ]);

    for (const file of templates()) {
      let after = await tsServer.diagnostics(file);
      for (
        let i = 0;
        i < 20 && !after.some((d) => /assignable/.test(d.message));
        i++
      ) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        after = await tsServer.diagnostics(file);
      }
      assert.ok(
        after.some((d) =>
          /'number' is not assignable to type 'string'/.test(d.message),
        ),
        `${path.relative(dir, file)}: ${JSON.stringify(after.map((d) => d.message))}`,
      );
    }
  });
});

describe("changes that refresh the tags templates see", () => {
  let dir: string;
  const sentinel = () =>
    path.join(dir, "node_modules/.cache/marko/templates-changed");
  const notify = (file: string, type: FileChangeType) => {
    fs.rmSync(sentinel(), { force: true });
    notifyTemplatesChanged({
      changes: [{ uri: URI.file(path.join(dir, file)).toString(), type }],
    });
    return fs.existsSync(sentinel());
  };

  before(() => {
    dir = fs.mkdtempSync(path.join(__dirname, "fixtures", "script", "__tags-"));
    fs.writeFileSync(path.join(dir, "tsconfig.json"), "{}");
  });

  after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(path.join(__dirname, "fixtures/node_modules"), {
      recursive: true,
      force: true,
    });
  });

  it("include tag directories, Marko configs and declarations", () => {
    assert.ok(notify("tags/button", FileChangeType.Deleted));
    assert.ok(notify("marko.json", FileChangeType.Created));
    assert.ok(notify("button.d.marko.ts", FileChangeType.Created));
    assert.ok(notify("button.marko", FileChangeType.Deleted));
  });

  it("include a class API template's component file", () => {
    assert.ok(notify("tags/button/component.ts", FileChangeType.Created));
    assert.ok(notify("button.component.js", FileChangeType.Deleted));
    assert.ok(notify("button.component-browser.ts", FileChangeType.Created));
  });

  it("reach the projects beneath a tag's directory, within its package", () => {
    const touched = (project: string) =>
      fs.existsSync(getTemplatesChangedFile(path.join(dir, project)));
    for (const project of ["app", "pkg"]) {
      fs.mkdirSync(path.join(dir, project), { recursive: true });
      fs.writeFileSync(path.join(dir, project, "tsconfig.json"), "{}");
    }
    fs.writeFileSync(path.join(dir, "pkg/package.json"), "{}");
    assert.ok(notify("tags/button.marko", FileChangeType.Created));
    assert.ok(touched("app"));
    assert.ok(!touched("pkg"));

    // A `marko.json` can name its own.
    fs.rmSync(getTemplatesChangedFile(path.join(dir, "app")));
    fs.writeFileSync(path.join(dir, "marko.json"), '{ "tags-dir": "./ui" }');
    assert.ok(notify("ui/button.marko", FileChangeType.Created));
    assert.ok(touched("app"));
    assert.ok(!touched("pkg"));
  });

  it("exclude edits and other files", () => {
    assert.ok(!notify("button.marko", FileChangeType.Changed));
    assert.ok(!notify("tags/button/style.css", FileChangeType.Created));
    assert.ok(!notify("my-component.ts", FileChangeType.Created));
  });
});
