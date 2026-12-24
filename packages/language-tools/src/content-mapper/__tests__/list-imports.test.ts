import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import url from "url";

import { listImports } from "../list-imports";
import { transform } from "../transform";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const fixtureDir = path.join(
  __dirname,
  "../../../../language-server/src/__tests__/fixtures/script",
);
const importReg =
  /\b(?:from|import|module|require)\s*\(?\s*(["'`])((?:(?!\1).)+)\1/g;

/** What a script imports by path outside of `node_modules`, less extensions. */
function importedFiles(fileName: string, script: string) {
  const files = new Set<string>();
  for (const [, , specifier] of script.matchAll(importReg)) {
    if (!/^(?:\.|\/|\w:)/.test(specifier)) continue;
    const file = path.resolve(path.dirname(fileName), specifier);
    if (/[/\\]node_modules[/\\]/.test(file)) continue;
    files.add(file.replace(/\.[cm]?[jt]sx?$/, ""));
  }
  return files;
}

describe("listed imports", () => {
  const templates = fs
    .readdirSync(fixtureDir, { recursive: true, encoding: "utf-8" })
    .filter((file) => file.endsWith(".marko") && !/__snapshots__/.test(file))
    .map((file) => path.join(fixtureDir, file));

  it("has every file a template's own script imports", () => {
    let count = 0;
    for (const fileName of templates) {
      const content = fs.readFileSync(fileName, "utf-8");
      const opts = { configFileName: "" };
      const { text } = transform(fileName, content, opts);
      const listed = importedFiles(
        fileName,
        listImports(fileName, content, opts),
      );
      for (const file of importedFiles(fileName, text)) {
        count++;
        assert.ok(listed.has(file), `${fileName} imports ${file}`);
      }
    }
    assert.ok(count > 100, `${count} imports`);
  });

  it("imports a template's component and the tags it names, or the declaration beside an installed one", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-list-"));
    try {
      const scope = (lookup: object) =>
        new Map([[dir, { lookup: () => lookup } as any]]);
      const tags: Record<string, string> = {
        used: "./tags/used.marko",
        other: "./tags/other.marko",
        div: "./tags/div.marko",
        "dotted.name": "./tags/dotted.name.marko",
      };
      const list = (fileName: string, content: string) =>
        Array.from(
          listImports(path.join(dir, fileName), content, {
            configFileName: "",
            scopes: scope({
              importFor: (_from: string, name: string) => tags[name],
            }),
          }).matchAll(/(?:import|from) "(.*)";/g),
          ([, specifier]) => specifier,
        );
      for (const file of [
        "page.component.ts",
        "other.component.ts",
        "node_modules/lib/typed.d.marko.ts",
      ]) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
        fs.writeFileSync(path.join(dir, file), "");
      }
      assert.deepEqual(
        list("page.marko", 'import Name from "<dotted.name>"\n<used/>').sort(),
        [
          "./page.component.js",
          "./tags/div.marko",
          "./tags/dotted.name.marko",
          "./tags/used.marko",
          "<dotted.name>",
        ],
      );
      assert.deepEqual(list("node_modules/lib/untyped.marko", "<used/>"), [
        "./tags/used.marko",
        "./tags/div.marko",
      ]);
      assert.deepEqual(
        [...new Set(list("node_modules/lib/typed.marko", "<used/>"))],
        ["./typed.d.marko.js"],
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads each way to name a module", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-list-"));
    try {
      const scope = (lookup: object) =>
        new Map([[dir, { lookup: () => lookup } as any]]);
      const specifiers = (content: string) => [
        ...listImports(path.join(dir, "index.marko"), content, {
          configFileName: "",
          scopes: scope({ importFor() {} }),
        }).matchAll(/import\((.*)\);/g),
      ];
      for (const content of [
        'import A from "./a.marko"',
        "import type {\n  Input,\n} from './a.marko'",
        'import "./a.marko"',
        'static export * from "./a.marko"',
        "static const a = import(/* name: 'a' */ `./a.marko`)",
        'static const a = import( // (b) "c" \r\n /* d **/ "./a.marko")',
        'static const a = import( // b\r "./a.marko")',
        'static import a = require("./a.marko")',
        'static declare module "./a.marko" {}',
        '<const/a=null as typeof import("./a.marko")/>',
        "/** @param {import('./a.marko')} a */",
      ]) {
        assert.deepEqual(
          specifiers(content).map(([, literal]) => literal.slice(1, -1)),
          ["./a.marko"],
          content,
        );
      }
      // Text that looks like the start of one does not hide the next.
      for (const content of [
        "/* from ' */ import A from \"./a.marko\"; const s = 'x'",
        'static const s = "import \'"; import A from "./a.marko"; const t = \'\'',
        '-- from ` here\n<${import("./a.marko")}/> `',
      ]) {
        assert.ok(
          specifiers(content).some(([, literal]) => literal === '"./a.marko"'),
          content,
        );
      }
      assert.equal(specifiers("import(a) <b>from</b>").length, 0);
      // Long runs of comments are read once.
      assert.equal(
        specifiers(`from ${"/* a */ // b ( \n".repeat(1e4)}`).length,
        0,
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
