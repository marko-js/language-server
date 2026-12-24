import assert from "assert";
import { type ChildProcess, spawn } from "child_process";
import { once } from "events";
import fs from "fs";
import { createRequire } from "module";
import os from "os";
import path from "path";
import { PassThrough, type Readable, type Writable } from "stream";
import url from "url";

import {
  fingerprintProject,
  getTemplatesChangedFile,
} from "../../content-mapper/fingerprint";
import { serve } from "../../content-mapper/server";
import { transform } from "../../content-mapper/transform";
import { ScriptLang } from "../../extractors/script";
import { getRuntimeAPI } from "../../extractors/script/util/get-runtime-api";
import { parse } from "../../parser";
import * as Project from "../project";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const packageDir = path.join(__dirname, "../../..");
const markoDir = path.join(require.resolve("marko/package.json"), "..");

// Both published entrypoints have to find the type files on their own; only
// the esm one has `import.meta.url` to work with.
const load = (entry: string) => {
  const file = path.join(packageDir, entry);
  return entry.endsWith(".mjs")
    ? import(url.pathToFileURL(file).href)
    : Promise.resolve(require(file));
};

describe("runtime types", () => {
  let projectDir: string;

  before(() => {
    // A pnpm project only exposes what it declares, so `marko` resolves from
    // the project root while `@marko/language-tools` (installed for the tool
    // depending on it, not the project) does not.
    projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-type-libs-"));
    fs.mkdirSync(path.join(projectDir, "node_modules"));
    fs.symlinkSync(
      markoDir,
      path.join(projectDir, "node_modules/marko"),
      "junction",
    );
  });

  after(() => {
    fs.rmSync(projectDir, { recursive: true, force: true });
  });

  for (const entry of ["dist/index.js", "dist/index.mjs"]) {
    it(`${entry} finds the shipped marko.internal.d.ts`, async () => {
      const { Project } = await load(entry);

      assert.equal(
        Project.internalTypesFile,
        path.join(packageDir, "marko.internal.d.ts"),
      );
      // The runtime types still come from the project's own `marko` install.
      assert.equal(
        Project.resolveTypesFile("marko", projectDir),
        path.join(markoDir, "index.d.ts"),
      );
    });
  }
});

describe("template declarations", () => {
  let dir: string;
  const write = (file: string, content: string) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
  };
  const transformed = (file: string, configFile = "tsconfig.json") => {
    const fileName = path.join(dir, file);
    return transform(fileName, fs.readFileSync(fileName, "utf-8"), {
      configFileName: path.join(dir, configFile),
      outputDirs: [path.join(dir, "dist")],
    }).text;
  };
  const reExport = /^export \* from "\.\/\w+\.d\.marko\.js";$/m;

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-declarations-"));
    fs.mkdirSync(path.join(dir, "node_modules"));
    fs.symlinkSync(markoDir, path.join(dir, "node_modules/marko"), "junction");
    write("tsconfig.json", JSON.stringify({ include: ["src"] }));
    write("tsconfig.all.json", "{}");
    for (const name of [
      "src/own",
      "src/legacy",
      "pkg/outside",
      "dist/built",
      "node_modules/dep/installed",
    ]) {
      write(`${name}.marko`, "<div>${input.n}</div>\n");
      write(
        name === "src/legacy" ? `${name}.d.marko` : `${name}.d.marko.ts`,
        "export interface Input { n: number }\n",
      );
    }
  });

  after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("checks the project's own templates from their source", () => {
    // Eg a declaration emitted beside its template without an `outDir`.
    assert.match(transformed("src/own.marko"), /input\.n/);
  });

  it("types a template by a legacy declaration written beside it", () => {
    // TypeScript never emits a `x.d.marko`, so one is always written by hand.
    assert.doesNotMatch(transformed("src/legacy.marko"), /input\.n/);
  });

  it("ignores problems in a package's legacy declaration", () => {
    write("node_modules/dep/old.marko", "<div/>\n");
    write("node_modules/dep/old.d.marko", "<const/x=1 as Marko._.Removed/>\n");
    const read = (file: string) => {
      const result = transform(path.join(dir, file), "<div/>\n", {
        configFileName: path.join(dir, "tsconfig.json"),
      });
      return result.diagnosticDirectives?.directives.map(
        ([, , start, end]) => end - start === result.text.length,
      );
    };
    assert.deepEqual(read("node_modules/dep/old.marko"), [true]);
    assert.equal(read("src/legacy.marko"), undefined);
  });

  it("imports what a linked package built by the package's name", () => {
    write("package.json", '{ "name": "root" }');
    write(
      "app/package.json",
      '{ "name": "app", "dependencies": { "@ws/lib": "1" } }',
    );
    write("lib/package.json", '{ "name": "@ws/lib" }');
    write("lib/marko.json", '{ "exports": "./dist" }');
    write("lib/dist/built.marko", "<div/>\n");
    write("lib/dist/built.d.marko.ts", "export {};\n");
    write("lib/dist/source.marko", "<div/>\n");
    write("app/tags/own.marko", "<div/>\n");
    write("app/tags/own.d.marko.ts", "export {};\n");
    for (const name of ["app", "lib"]) {
      const link = path.join(dir, "node_modules/@ws", name);
      fs.mkdirSync(path.dirname(link), { recursive: true });
      fs.symlinkSync(path.join(dir, name), link, "junction");
    }
    Project.clearCaches();
    const { text } = transform(
      path.join(dir, "app/page.marko"),
      "<built/><source/><own/>\n",
      { configFileName: path.join(dir, "app/tsconfig.json") },
    );
    for (const specifier of [
      "@ws/lib/dist/built.marko",
      "../lib/dist/source.marko",
      "./tags/own.marko",
    ]) {
      assert.ok(text.includes(`import("${specifier}")`), specifier);
    }
  });

  it("answers in the module format TypeScript emits a declaration in", () => {
    // `dep` has no type, and what is written in `dist` is the project's.
    write("esm/package.json", '{ "name": "esm", "type": "module" }');
    write("esm/src/own.marko", "<div/>\n");
    write("esm/node_modules/dep/x.marko", "<div/>\n");
    write("esm/node_modules/dep/package.json", '{ "name": "dep" }');
    const root = path.join(dir, "esm");
    const read = (file: string, rootDir?: string) =>
      transform(path.join(root, file), "<div/>\n", {
        configFileName: path.join(root, "tsconfig.json"),
        declarations: rootDir
          ? {
              rootDir: path.join(root, rootDir),
              dir: path.join(root, "dist"),
            }
          : undefined,
      }).extension;
    assert.equal(read("node_modules/dep/x.marko"), ".js");
    assert.equal(read("node_modules/dep/x.marko", "src"), ".js");
    assert.equal(read("node_modules/dep/x.marko", "."), ".mjs");
    assert.equal(read("src/own.marko", "."), ".ts");
  });

  it("reads what a config includes as TypeScript does", () => {
    const own = (file: string, config: object) => {
      write("tsconfig.match.json", JSON.stringify(config));
      Project.clearConfigCaches();
      return Project.getProjectFiles(path.join(dir, "tsconfig.match.json")).has(
        path.join(dir, file),
      );
    };
    const include = ["src"];
    for (const [file, config, expected] of [
      ["src/a.marko", {}, true],
      ["src/a/b.marko", { include }, true],
      ["src2/a.marko", { include }, false],
      ["src/.a/b.marko", { include }, false],
      ["src/.a/b.marko", { include: ["src/.a/*"] }, true],
      ["src/a.marko", { include: ["src/*.marko"] }, true],
      ["src/a/b.marko", { include: ["src/*.marko"] }, false],
      ["src/a/b.marko", { include: ["src/**/?.marko"] }, true],
      ["src/a/bc.marko", { include: ["src/**/?.marko"] }, false],
      ["src/a/b.marko", { include: ["${configDir}/src/*/b.marko"] }, true],
      ["src/a/b.marko", { include, exclude: ["src/a"] }, false],
      ["src/ab.marko", { include, exclude: ["src/a"] }, true],
      ["src/a/b.marko", { include, exclude: ["**/a"] }, false],
      ["src/a/b.marko", { include, exclude: ["src/**/b.*"] }, false],
      ["src/.a/b.marko", { include: ["src/.a/*"], exclude: ["src/*"] }, false],
      ["src/a.marko", { files: ["src/a.marko"], exclude: ["src"] }, true],
      ["src/b.marko", { files: ["src/a.marko"] }, false],
      ["src/b.marko", { files: ["src/a.marko"], include }, true],
    ] as const) {
      assert.equal(own(file, config), expected, JSON.stringify([file, config]));
    }
  });

  it("types a package's templates by the declarations beside them", () => {
    assert.match(transformed("pkg/outside.marko"), reExport);
    assert.match(
      transformed("dist/built.marko", "tsconfig.all.json"),
      reExport,
    );
    assert.match(
      transformed("node_modules/dep/installed.marko", "tsconfig.all.json"),
      reExport,
    );
  });
});

describe("project configs", () => {
  let dir: string;
  const write = (file: string, content: unknown) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), JSON.stringify(content));
  };
  const reads = (file: string) => Project.readsTemplates(path.join(dir, file));
  const mapper = { package: "@marko/language-tools", extensions: [".marko"] };

  beforeEach(() => {
    Project.clearCaches();
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-config-"));
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("finds the nearest tsconfig or jsconfig", () => {
    write("tsconfig.json", {});
    write("app/jsconfig.json", {});
    fs.mkdirSync(path.join(dir, "app/src"));
    assert.equal(
      Project.findConfigFile(path.join(dir, "app/src")),
      path.join(dir, "app/jsconfig.json"),
    );
  });

  it("reads templates through a config's own mapper", () => {
    write("tsconfig.json", { contentMappers: [mapper] });
    write("other.json", { contentMappers: [] });
    // Comments and trailing commas, as TypeScript reads a config.
    fs.writeFileSync(
      path.join(dir, "loose.json"),
      `{\n  // ",]"\n  "contentMappers": [{ "package": "@marko/language-tools", "extensions": [".marko",], },],\n}\n`,
    );
    fs.writeFileSync(
      path.join(dir, "bom.json"),
      "\uFEFF" + JSON.stringify({ contentMappers: [mapper] }),
    );
    assert.ok(reads("tsconfig.json"));
    assert.ok(!reads("other.json"));
    assert.ok(reads("loose.json"));
    assert.ok(reads("bom.json"));
  });

  it("reads templates through an extended config's mapper", () => {
    write("base.json", { contentMappers: [mapper] });
    write("empty.json", { contentMappers: [] });
    write("node_modules/shared/tsconfig.json", { extends: "../../base.json" });
    write("a.json", { extends: "./base" });
    write("b.json", { extends: ["./base.json", "./empty.json"] });
    write("c.json", { extends: "shared" });
    write("node_modules/@org/named/package.json", { tsconfig: "./ts.json" });
    write("node_modules/@org/named/ts.json", { contentMappers: [mapper] });
    write("d.json", { extends: "@org/named" });
    write("cycle.json", { extends: "./cycle.json" });
    assert.ok(reads("a.json"));
    assert.ok(!reads("b.json"));
    assert.ok(reads("c.json"));
    assert.ok(reads("d.json"));
    assert.ok(!reads("cycle.json"));
  });
});

describe("project fingerprint", () => {
  let dir: string;
  const identity = (outputDirs: string[] = [], config = "tsconfig.json") =>
    fingerprintProject(path.join(dir, config), outputDirs).identity;
  const write = (file: string, content = "") => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
  };

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-fingerprint-"));
    fs.mkdirSync(path.join(dir, "node_modules"));
    fs.symlinkSync(markoDir, path.join(dir, "node_modules/marko"), "junction");
    write("src/tags/a.marko");
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("tracks workspace lockfiles even when a package has its own", () => {
    write("apps/shop/tsconfig.json", "{}");
    write("apps/shop/package.json", "{}");
    write(".git/HEAD");
    const config = path.join(dir, "apps/shop/tsconfig.json");
    const read = () => fingerprintProject(config, []);
    const unlocked = read();
    const local = path.join(dir, "apps/shop/yarn.lock");
    const workspace = path.join(dir, "pnpm-lock.yaml");
    assert.ok(unlocked.watchedFiles.includes(workspace));
    assert.ok(!unlocked.watchedFiles.includes(path.join(dir, "../yarn.lock")));
    write("pnpm-lock.yaml", "integrity: a");
    const first = read();
    assert.notEqual(first.identity, unlocked.identity);
    assert.ok(first.watchedFiles.includes(local));
    write("pnpm-lock.yaml", "integrity: b");
    const second = read();
    assert.notEqual(second.identity, first.identity);
    write("apps/shop/yarn.lock", "integrity: b");
    const nested = read();
    assert.notEqual(nested.identity, second.identity);
    assert.ok(nested.watchedFiles.includes(workspace));
    write("pnpm-lock.yaml", "integrity: c");
    assert.notEqual(read().identity, nested.identity);
    write("pnpm-lock.yaml", "integrity: b");
    fs.unlinkSync(local);
    assert.equal(read().identity, second.identity);
    fs.unlinkSync(workspace);
    assert.equal(read().identity, unlocked.identity);
  });

  it("tells apart the projects of a workspace that are alike", () => {
    for (const id of ["a", "b"]) {
      write(`${id}/tsconfig.json`, "{}");
      write(`${id}/package.json`, "{}");
      write(`${id}/pnpm-lock.yaml`, "integrity: a");
    }
    // A workspace's root can have either alone.
    for (const file of ["package.json", "pnpm-lock.yaml"]) {
      write(file, "{}");
      assert.notEqual(
        identity([], "a/tsconfig.json"),
        identity([], "b/tsconfig.json"),
      );
      fs.unlinkSync(path.join(dir, file));
    }
  });

  it("requires a readable nonempty lockfile to skip installed tag scans", () => {
    write(".git/HEAD");
    const fast = () =>
      !!fingerprintProject(path.join(dir, "tsconfig.json"), []).projectKey;
    assert.equal(fast(), false);
    for (const file of [
      "pnpm-lock.yaml",
      "package-lock.json",
      "npm-shrinkwrap.json",
      "yarn.lock",
      "bun.lock",
      "bun.lockb",
    ]) {
      write(file);
      assert.equal(fast(), false);
      write(file, "locked");
      assert.equal(fast(), true);
      fs.unlinkSync(path.join(dir, file));
    }
  });

  it("refreshes a reused project when a hoisted install follows a lockfile change", () => {
    write(".git/HEAD");
    write("apps/shop/tsconfig.json", "{}");
    write("apps/shop/src/view.marko");
    const marker = "node_modules/.package-lock.json";
    const config = path.join(dir, "apps/shop/tsconfig.json");
    const read = (prev?: ReturnType<typeof fingerprintProject>) =>
      fingerprintProject(config, [], undefined, prev);
    const unlocked = read();
    assert.ok(unlocked.watchedFiles.includes(path.join(dir, marker)));
    assert.equal(unlocked.projectKey, undefined);
    write("package-lock.json", "one");
    const first = read();
    assert.ok(first.project);
    assert.equal(read(first).project, first.project);
    write("package-lock.json", "two");
    const pending = read(first);
    assert.notEqual(pending.project, first.project);
    write(marker, "2");
    const installed = read(pending);
    assert.notEqual(installed.project, pending.project);
    assert.equal(installed.identity, pending.identity);
    assert.equal(read(installed).project, installed.project);
    write(marker, "02");
    const moved = read(installed);
    assert.notEqual(moved.project, installed.project);
    assert.equal(moved.identity, installed.identity);
    fs.unlinkSync(path.join(dir, marker));
    assert.equal(read(moved).identity, pending.identity);
    fs.unlinkSync(path.join(dir, "package-lock.json"));
    write(marker, "1");
    assert.equal(read().projectKey, undefined);
  });

  it("returns install watches even when a resolved manifest disappears", () => {
    write(".git/HEAD");
    write("pnpm-lock.yaml", "locked");
    const manifest = "node_modules/@marko/compiler/package.json";
    write(manifest, '{"name":"@marko/compiler"}');
    const read = () => fingerprintProject(path.join(dir, "tsconfig.json"), []);
    const first = read();
    assert.ok(first.watchedFiles.includes(path.join(dir, manifest)));
    fs.unlinkSync(path.join(dir, manifest));
    const during = read();
    assert.ok(during.watchedFiles.includes(path.join(dir, "pnpm-lock.yaml")));
    assert.notEqual(first.identity, during.identity);
  });

  it("watches linked dependencies through successive lookup failures and repairs", () => {
    write("app/tsconfig.json", "{}");
    write("app/marko.json", '{"taglib-imports":["../ui/defs.json"]}');
    const app = path.join(dir, "app");
    const read = () => fingerprintProject(path.join(app, "tsconfig.json"), []);
    const missing = read();
    assert.ok(missing.project?.lookup(app).error);
    assert.ok(missing.watchedFiles.includes(path.join(dir, "ui/defs.json")));
    write("ui/defs.json", '{"taglib-imports":["./tags.json"]}');
    const next = read();
    assert.notEqual(next.identity, missing.identity);
    assert.ok(next.watchedFiles.includes(path.join(dir, "ui/tags.json")));
    write("ui/a.marko");
    write("ui/tags.json", '{"<card>":{"template":"./a.marko"}}');
    const repaired = read();
    assert.notEqual(repaired.identity, next.identity);
    assert.ok(repaired.project?.lookup(app).get("card"));
  });

  it("tracks the parent of a missing discovery directory outside the config", () => {
    write("app/tsconfig.json", "{}");
    write("package.json", '{"name":"app"}');
    const dirTimes = new Map<string, number>();
    const result = fingerprintProject(
      path.join(dir, "app/tsconfig.json"),
      [],
      dirTimes,
    );
    assert.ok(result.project);
    assert.ok(result.watchedFiles.includes(path.join(dir, "tags")));
    assert.equal(dirTimes.get(dir), fs.statSync(dir).mtimeMs);
  });

  it("follows discovery outside the root through the config's includes", () => {
    write("app/tsconfig.json", '{"include":["../src"]}');
    const included = identity([], "app/tsconfig.json");
    write("src/tags/other.marko");
    assert.notEqual(identity([], "app/tsconfig.json"), included);
  });

  it("follows an include the walk leaves out", () => {
    write(".hidden/a.marko");
    const read = () => {
      Project.clearCaches();
      return identity([path.join(dir, "dist")]);
    };
    for (const included of [".hidden", "dist/types"]) {
      write("tsconfig.json", JSON.stringify({ include: ["src", included] }));
      const before = read();
      write(`${included}/tags/b.marko`);
      if (included === ".hidden") assert.notEqual(read(), before);
      else assert.equal(read(), before);
    }
  });

  it("follows the declarations of a linked package's tags", () => {
    write("package.json", '{"name":"app","dependencies":{"lib":"1"}}');
    write("lib/package.json", '{"name":"lib"}');
    write("lib/marko.json", '{"exports":"./tags"}');
    write("lib/tags/linked.marko");
    fs.mkdirSync(path.join(dir, "app/node_modules"), { recursive: true });
    write("app/package.json", '{"name":"app","dependencies":{"lib":"1"}}');
    write("app/tsconfig.json", "{}");
    fs.symlinkSync(
      path.join(dir, "lib"),
      path.join(dir, "app/node_modules/lib"),
      "junction",
    );
    const read = () => {
      Project.clearCaches();
      return identity([], "app/tsconfig.json");
    };
    const before = read();
    assert.equal(read(), before);
    write("lib/tags/linked.d.marko.ts");
    assert.notEqual(read(), before);
  });

  it("opens a project whose linked package names a tag under a file", () => {
    write("lib/package.json", '{"name":"lib"}');
    write("lib/marko.json", '{"<linked>":{"template":"./dist/linked.marko"}}');
    write("lib/dist");
    fs.mkdirSync(path.join(dir, "app/node_modules"), { recursive: true });
    write("app/package.json", '{"name":"app","dependencies":{"lib":"1"}}');
    write("app/tsconfig.json", "{}");
    fs.symlinkSync(
      path.join(dir, "lib"),
      path.join(dir, "app/node_modules/lib"),
      "junction",
    );
    Project.clearCaches();
    assert.ok(identity([], "app/tsconfig.json"));
  });

  it("changes when a tag is added", () => {
    const before = identity();
    write("src/components/b/index.marko");
    assert.notEqual(identity(), before);
  });

  it("ignores files that cannot define a tag, and other templates", () => {
    const before = identity();
    write("src/tags/notes.md");
    write("src/tags/a.css");
    write("src/pages/index.marko");
    assert.equal(identity(), before);
  });

  it("watches tag definitions named by a taglib, including missing ones", () => {
    write(
      "marko.json",
      `{
      // Definitions may live outside a tags directory.
      "<card>": "./card.json",
      "tags": { "badge": "./badge.json" }
    }`,
    );
    const fingerprint = () =>
      fingerprintProject(path.join(dir, "tsconfig.json"), []);
    for (const file of ["card.json", "badge.json"]) {
      const missing = fingerprint();
      assert.ok(missing.watchedFiles.includes(path.join(dir, file)));
      write(file, '{"template":"./a.marko"}');
      const before = fingerprint();
      assert.notEqual(before.identity, missing.identity);
      write(file, '{"template":"./b.marko"}');
      assert.notEqual(identity(), before.identity);
    }
  });

  it("tracks missing and cyclic imports relative to each declaring file", () => {
    const fingerprint = () =>
      fingerprintProject(path.join(dir, "tsconfig.json"), []);
    write("marko.json", '{"taglib-imports":["./ui/config.json"]}');
    const missing = fingerprint();
    assert.ok(missing.watchedFiles.includes(path.join(dir, "ui/config.json")));
    write(
      "ui/config.json",
      '{"taglibImports":["../marko.json","./nested.json"]}',
    );
    fs.mkdirSync(path.join(dir, "custom"));
    write("ui/nested.json", '{"<card>":"./card.json","tags-dir":"../custom"}');
    const found = fingerprint();
    assert.notEqual(found.identity, missing.identity);
    assert.equal(
      found.watchedFiles.filter((file) => file === path.join(dir, "marko.json"))
        .length,
      1,
    );
    write("ui/card.json", '{"template":"./a.marko"}');
    const before = identity();
    assert.notEqual(before, found.identity);
    write("custom/card.marko");
    assert.notEqual(identity(), before);
    fs.unlinkSync(path.join(dir, "ui/nested.json"));
    assert.ok(
      fingerprint().watchedFiles.includes(path.join(dir, "ui/nested.json")),
    );
  });

  it("follows a marko.json tags-dir", () => {
    write("marko.json", JSON.stringify({ "tags-dir": "./src/ui" }));
    const before = identity();
    write("src/ui/button.marko");
    assert.notEqual(identity(), before);
  });

  it("changes when a declaration appears beside a template, or a legacy one changes", () => {
    let before = identity();
    write("src/pages/index.d.marko.ts");
    assert.notEqual(identity(), before);

    write("src/pages/legacy.d.marko", "export interface Input {}");
    before = identity();
    write("src/pages/legacy.d.marko", "export interface Input { a: 1 }");
    assert.notEqual(identity(), before);
    assert.ok(
      fingerprintProject(
        path.join(dir, "tsconfig.json"),
        [],
      ).watchedFiles.includes(path.join(dir, "src/pages/legacy.d.marko")),
    );
  });

  const tagsDir = path.dirname(
    createRequire(require.resolve("marko/package.json")).resolve(
      "@marko/runtime-tags/package.json",
    ),
  );

  it("uses an outside include's installation and inherited script-lang", () => {
    write("app/tsconfig.json", '{"include":["../shared/src"]}');
    write("shared/src/index.marko");
    write("shared/marko.json", '{"script-lang":"ts"}');
    fs.mkdirSync(path.join(dir, "app/node_modules"));
    fs.symlinkSync(
      tagsDir,
      path.join(dir, "app/node_modules/marko"),
      "junction",
    );
    const read = () =>
      fingerprintProject(path.join(dir, "app/tsconfig.json"), []);
    const before = read();
    const src = path.join(dir, "shared/src");
    assert.equal(before.project?.lookup(src).forceAPI, "tags");
    assert.equal(
      Project.getCompilerProject(src, before.scopes).lookup(src).forceAPI,
      undefined,
    );
    write("shared/src/components/my-card.marko");
    const added = read();
    assert.notEqual(added.identity, before.identity);
    assert.ok(
      Project.getCompilerProject(src, added.scopes).lookup(src).get("my-card"),
    );
    assert.ok(added.watchedFiles.includes(path.join(dir, "shared/marko.json")));
    write("shared/marko.json", '{"script-lang":"js"}');
    assert.notEqual(read().identity, added.identity);
  });

  for (const rootVersion of [5, 6]) {
    it(`uses the nested runtime for both identity and extraction under Marko ${rootVersion}`, () => {
      if (rootVersion === 6) {
        fs.unlinkSync(path.join(dir, "node_modules/marko"));
        fs.symlinkSync(
          tagsDir,
          path.join(dir, "node_modules/marko"),
          "junction",
        );
      }
      write("app/package.json", '{"name":"app","dependencies":{"marko":"*"}}');
      write("app/page.marko", "<div/>");
      const configFileName = path.join(dir, "tsconfig.json");
      const read = () => fingerprintProject(configFileName, []);
      const before = read();
      const app = path.join(dir, "app");
      const script = ({ scopes }: ReturnType<typeof read>) =>
        transform(path.join(app, "page.marko"), "<div/>", {
          configFileName,
          scopes,
        }).text;
      assert.equal(
        script(before).includes("Marko.Component"),
        rootVersion === 5,
      );
      fs.mkdirSync(path.join(app, "node_modules"));
      fs.symlinkSync(
        rootVersion === 5 ? tagsDir : markoDir,
        path.join(app, "node_modules/marko"),
        "junction",
      );
      Project.clearCaches();
      const after = read();
      assert.notEqual(after.identity, before.identity);
      assert.equal(
        Project.getCompilerProject(dir, after.scopes).lookup(dir).forceAPI,
        rootVersion === 6 ? "tags" : undefined,
      );
      assert.equal(
        Project.getCompilerProject(app, after.scopes).lookup(app).forceAPI,
        rootVersion === 5 ? "tags" : undefined,
      );
      assert.equal(
        script(after).includes("Marko.Component"),
        rootVersion === 6,
      );
    });
  }

  it("looks above a directory once for those beside it", () => {
    write("package.json", '{"name":"app"}');
    write("src/marko.json", '{"script-lang":"ts"}');
    const read = (file: string) =>
      Project.getScriptLang(path.join(dir, file), ScriptLang.js);
    assert.equal(read("src/ui/a/index.marko"), ScriptLang.ts);
    const { existsSync } = fs;
    const looked = new Set<string>();
    fs.existsSync = (file) => {
      looked.add(path.dirname(String(file)));
      return existsSync(file);
    };
    try {
      assert.equal(read("src/ui/b/index.marko"), ScriptLang.ts);
    } finally {
      fs.existsSync = existsSync;
    }
    assert.deepEqual([...looked], [path.join(dir, "src/ui/b")]);
  });

  it("includes script-lang when there are no tag definitions", () => {
    write("src/marko.json", '{"script-lang":"js"}');
    const js = identity();
    write("src/marko.json", '{"script-lang":"ts"}');
    assert.notEqual(identity(), js);
    write("src/app/tsconfig.json", "{}");
    const ts = identity([], "src/app/tsconfig.json");
    write("src/marko.json", '{"script-lang":"js"}');
    assert.notEqual(identity([], "src/app/tsconfig.json"), ts);
  });

  it("matches a class component beside template.marko", () => {
    write("src/ui/template.marko");
    const before = identity();
    write("src/ui/component.js");
    assert.notEqual(identity(), before);
    assert.match(
      transform(
        path.join(dir, "src/ui/template.marko"),
        "// use class\n<div/>",
        { configFileName: path.join(dir, "tsconfig.json") },
      ).text,
      /\.\/component/,
    );
  });

  it("changes when a component file comes or goes beside a template", () => {
    write("src/pages/index.marko");
    write("src/pages/other.marko");
    let before = identity();
    write("src/pages/component.ts");
    assert.notEqual(identity(), before);

    before = identity();
    write("src/pages/other.component-browser.js");
    assert.notEqual(identity(), before);

    before = identity();
    fs.rmSync(path.join(dir, "src/pages/component.ts"));
    assert.notEqual(identity(), before);

    // Not beside its template.
    before = identity();
    write("src/pages/unrelated.component.ts");
    assert.equal(identity(), before);
  });

  it("changes with the config's kind and what it includes", () => {
    write("tsconfig.json", JSON.stringify({ include: ["src"] }));
    write("jsconfig.json", JSON.stringify({ include: ["src"] }));
    const before = identity();
    assert.notEqual(identity([], "jsconfig.json"), before);
    for (const config of [
      { include: ["src", "lib"] },
      { include: ["src/*"] },
      { include: ["src"], exclude: ["src/vendor"] },
    ]) {
      write("tsconfig.json", JSON.stringify(config));
      Project.clearConfigCaches();
      assert.notEqual(identity(), before);
    }
  });

  it("ignores output directories", () => {
    const outDir = path.join(dir, "dist");
    const before = identity([outDir]);
    write("dist/tags/a.marko");
    assert.equal(identity([outDir]), before);
  });

  it("survives the project moving", () => {
    const before = identity();
    const moved = `${dir}-moved`;
    fs.renameSync(dir, moved);
    dir = moved;
    assert.equal(identity(), before);
  });
});

describe("content mapper server", () => {
  let dir: string;
  const write = (file: string, content = "") => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
  };

  /** Send requests as TypeScript does, to a mapper serving on the streams. */
  const connect = (input: Writable, output: Readable) => {
    const pending: ((message: any) => void)[] = [];
    let received = "";
    let id = 0;
    // Its length is in bytes, which "latin1" keeps as a character each.
    output.on("data", (chunk: Buffer) => {
      received += chunk.toString("latin1");
      let header: RegExpExecArray | null;
      while ((header = /^Content-Length: (\d+)\r\n\r\n/.exec(received))) {
        const end = header[0].length + Number(header[1]);
        if (received.length < end) break;
        const body = received.slice(header[0].length, end);
        pending.shift()!(JSON.parse(Buffer.from(body, "latin1").toString()));
        received = received.slice(end);
      }
    });
    return (method: string, params: object) =>
      new Promise<any>((resolve) => {
        pending.push((message) => resolve(message.result ?? message.error));
        const body = JSON.stringify({
          jsonrpc: "2.0",
          id: ++id,
          method,
          params,
        });
        input.write(
          `Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`,
        );
      });
  };
  const serveInProcess = () => {
    const input = new PassThrough();
    const output = new PassThrough();
    serve(input, output);
    return connect(input, output);
  };
  /**
   * The built mapper, run as TypeScript runs it: without the `NODE_PATH` pnpm
   * runs tests with, which finds packages a project does not install, unless
   * one is given.
   */
  let mappers: ChildProcess[] = [];
  const runMapper = (nodePath?: string) => {
    const { NODE_PATH: _, ...env } = process.env;
    const mapper = spawn(
      process.execPath,
      [path.join(packageDir, "dist/content-mapper.js")],
      {
        env: nodePath ? { ...env, NODE_PATH: nodePath } : env,
        stdio: ["pipe", "pipe", "ignore"],
      },
    );
    mappers.push(mapper);
    return connect(mapper.stdin, mapper.stdout);
  };
  const openProject = async (request: ReturnType<typeof connect>) => {
    await request("initialize", { positionEncodings: ["utf-16"] });
    await request("openProject", {
      configFileName: path.join(dir, "tsconfig.json"),
      projectHandle: "1",
      compilerOptions: {},
    });
  };

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "marko-server-"));
    fs.mkdirSync(path.join(dir, "node_modules"));
    fs.symlinkSync(markoDir, path.join(dir, "node_modules/marko"), "junction");
    write("tsconfig.json", "{}");
  });

  afterEach(() => {
    for (const mapper of mappers) mapper.kill();
    mappers = [];
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("uses a tags runtime declared without marko for both discovery and types", async () => {
    fs.unlinkSync(path.join(dir, "node_modules/marko"));
    fs.mkdirSync(path.join(dir, "node_modules/@marko"));
    const fromMarko = createRequire(path.join(markoDir, "package.json"));
    for (const name of ["@marko/runtime-tags", "@marko/compiler"]) {
      fs.symlinkSync(
        path.dirname(fromMarko.resolve(name + "/package.json")),
        path.join(dir, "node_modules", name),
        "junction",
      );
    }
    write(
      "package.json",
      '{"dependencies":{"@marko/runtime-tags":"6","@marko/compiler":"5"}}',
    );
    const project = Project.getCompilerProject(dir);
    assert.equal(project.lookup(dir).forceAPI, "tags");
    assert.equal(Project.getCoreCompiler(dir).project, project);
    assert.equal(
      Project.getRuntimeTypes(dir).markoTypesSpecifier,
      "@marko/runtime-tags",
    );
    const mapper = serveInProcess();
    await openProject(mapper);
    const result = await mapper("transform", {
      projectHandle: "1",
      fileName: path.join(dir, "index.marko"),
      content: "<div/>",
    });
    assert.match(result.text, /reference types="@marko\/runtime-tags"/);
    write("nested/package.json", '{"dependencies":{"marko":"5"}}');
    fs.symlinkSync(markoDir, path.join(dir, "node_modules/marko"), "junction");
    assert.equal(
      Project.getRuntimeTypes(path.join(dir, "nested")).markoTypesSpecifier,
      "marko",
    );
    const nested = path.join(dir, "nested");
    const fingerprint = fingerprintProject(path.join(dir, "tsconfig.json"), []);
    assert.equal(
      Project.getCompilerProject(nested, fingerprint.scopes).lookup(nested)
        .forceAPI,
      undefined,
    );
  });

  it("uses the existing parse between the compiler's path rule and default", () => {
    const lookup = Project.getCompilerProject(dir).lookup(dir);
    const page = (source: string) =>
      parse(source, path.join(dir, "page.marko"));
    const tags = {
      get: lookup.get.bind(lookup),
      forceAPI: undefined,
      fallbackAPI: "tags" as const,
    };
    assert.equal(getRuntimeAPI(lookup, page("<div/>")), "class");
    assert.equal(getRuntimeAPI(tags, page("<div/>")), "tags");
    assert.equal(
      getRuntimeAPI({ ...tags, forceAPI: "tags" }, page("class {}")),
      "tags",
    );
    assert.equal(getRuntimeAPI(tags, page("class {}")), "class");
    assert.equal(getRuntimeAPI(lookup, page("<show/>")), "tags");
    assert.equal(
      getRuntimeAPI(
        { ...tags, get: () => undefined, fallbackAPI: "class" },
        page("<show/>"),
      ),
      "class",
    );
    assert.equal(getRuntimeAPI(tags, page('<div attr:modifier="1"/>')), "tags");
    assert.equal(
      getRuntimeAPI(lookup, page("<div/><!-- use tags --><div/>")),
      "tags",
    );
  });

  it("extracts through the project that fingerprinted the mapper inputs", async () => {
    write("marko.json", '{"<shared-card>":{"template":"./tags/shared.marko"}}');
    write("tags/shared.marko");
    const configFileName = path.join(dir, "tsconfig.json");
    const { scopes } = fingerprintProject(configFileName, []);
    fs.unlinkSync(path.join(dir, "marko.json"));
    const result = transform(
      path.join(dir, "index.marko"),
      "<shared-card>Hello</shared-card>",
      { configFileName, scopes },
    );
    assert.match(result.text, /shared\.marko/);
    assert.match(result.text, /\["content"\]/);
  });

  it("revalidates a shared project, replacing it when the install or root config changes", async () => {
    write(".git/HEAD");
    write("pnpm-lock.yaml", "a");
    write("package.json", '{"name":"app"}');
    write(
      "node_modules/@marko/compiler/project.js",
      `
      const fs = require("fs");
      const path = require("path");
      let count = 0;
      exports.Project = class {
        discoveryNames = [];
        constructor({root}) {
          this.root = root;
          this.id = ++count;
          this.version = 0;
        }
        async revalidate() {
          await new Promise(resolve => setImmediate(resolve));
          if (fs.existsSync(path.join(this.root, "fail"))) throw new Error("broken cache");
          this.version = fs.existsSync(path.join(this.root, "changed")) ? 1 : 0;
        }
        lookup() {
          return { digest: this.id * 10 + this.version, dependencies: {}, tags: [] };
        }
      };
      exports.forEachDependency = () => {};
      exports.count = () => count;
    `,
    );
    const request = serveInProcess();
    const count = require(
      path.join(dir, "node_modules/@marko/compiler/project.js"),
    ).count;
    const open = async (projectHandle: string) =>
      (
        await request("openProject", {
          configFileName: path.join(dir, "tsconfig.json"),
          projectHandle,
          compilerOptions: {},
        })
      ).configIdentity;
    const first = await open("1");
    assert.equal(await open("2"), first);
    write("changed");
    assert.notEqual(await open("3"), first);
    assert.equal(count(), 1);
    write("pnpm-lock.yaml", "b");
    await open("4");
    assert.equal(count(), 2);
    write("package.json", '{"name":"other"}');
    await open("5");
    assert.equal(count(), 3);
    write("fail");
    await open("6");
    assert.equal(count(), 4);
    fs.unlinkSync(path.join(dir, "fail"));
    fs.unlinkSync(path.join(dir, "pnpm-lock.yaml"));
    await open("7");
    await open("8");
    assert.equal(count(), 6);
  });

  it("signals a change detected during transform once so TypeScript can reopen untouched siblings", async () => {
    const request = serveInProcess();
    const fileName = path.join(dir, "src/index.marko");
    const marker = getTemplatesChangedFile(dir);
    const read = () =>
      request("transform", {
        fileName,
        content: "<new-tag/>",
        projectHandle: "1",
      });
    write("src/index.marko", "<new-tag/>");
    write("src/other.marko", "<new-tag/>");
    await openProject(request);
    await read();
    assert.ok(!fs.existsSync(marker));
    write("src/tags/new-tag.marko");
    await read();
    assert.ok(fs.existsSync(marker));
    fs.unlinkSync(marker);
    write("src/unrelated.txt");
    await read();
    assert.ok(!fs.existsSync(marker));
    await openProject(request);
    assert.ok(!fs.existsSync(marker));
  });

  it("finds tags added since the project opened when a template is read again", async () => {
    // As `tsc -w` does: it reads every template again when a file is added,
    // without reopening the project.
    const request = serveInProcess();
    const fileName = path.join(dir, "src/index.marko");
    const content = "<a-tag/>\n<b-tag/>\n";
    const read = async () =>
      (await request("transform", { fileName, content, projectHandle: "1" }))
        .text as string;
    write("src/index.marko", content);
    await openProject(request);

    assert.doesNotMatch(await read(), /a-tag\.marko/);
    write("src/tags/a-tag.marko");
    assert.match(await read(), /a-tag\.marko/);
    write("src/tags/b-tag.marko");
    assert.match(await read(), /b-tag\.marko/);
  });

  it("finds a package.json added to the output when the next template is read", async () => {
    const request = serveInProcess();
    const read = async (name: string) =>
      (
        await request("transform", {
          fileName: path.join(dir, "src", name),
          content: "<div/>",
          projectHandle: "1",
        })
      ).extension as string;
    write("package.json", '{"name":"app"}');
    await request("openProject", {
      configFileName: path.join(dir, "tsconfig.json"),
      projectHandle: "1",
      compilerOptions: {
        rootDir: path.join(dir, "src"),
        outDir: path.join(dir, "dist"),
      },
    });

    assert.equal(await read("a.marko"), ".ts");
    write("dist/package.json", '{"type":"module"}');
    assert.equal(await read("b.marko"), ".mts");
    assert.equal(await read("a.marko"), ".mts");
  });

  it("finds tags added to a project without a config when a template is read again", async () => {
    const request = serveInProcess();
    const fileName = path.join(dir, "index.marko");
    const read = async () =>
      (
        await request("transform", {
          fileName,
          content: "<a-tag/>\n",
          projectHandle: "1",
        })
      ).text as string;
    write("package.json", "{}");
    write("index.marko", "<a-tag/>\n");
    await request("initialize", { positionEncodings: ["utf-16"] });
    await request("openProject", {
      configFileName: "",
      projectHandle: "1",
      compilerOptions: {},
    });

    assert.doesNotMatch(await read(), /a-tag\.marko/);
    write("tags/a-tag.marko");
    assert.match(await read(), /a-tag\.marko/);
  });

  it("reads what is above a template without a config again for each", async () => {
    const request = serveInProcess();
    const read = (name: string) =>
      request("transform", {
        fileName: path.join(dir, `ui/${name}/index.marko`),
        content: "<div/>\n",
        projectHandle: "1",
      });
    fs.mkdirSync(path.join(dir, "node_modules/@marko"));
    fs.symlinkSync(
      path.dirname(
        createRequire(path.join(markoDir, "package.json")).resolve(
          "@marko/runtime-tags/package.json",
        ),
      ),
      path.join(dir, "node_modules/@marko/runtime-tags"),
      "junction",
    );
    write("package.json", '{"name":"app","dependencies":{"marko":"5"}}');
    write("marko.json", '{"script-lang":"js"}');
    await request("initialize", { positionEncodings: ["utf-16"] });
    await request("openProject", {
      configFileName: "",
      projectHandle: "1",
      compilerOptions: {},
    });
    const before = await read("a");
    assert.equal(before.extension, ".js");
    assert.match(before.text, /reference types="marko"/);
    write("ui/marko.json", '{"script-lang":"ts"}');
    write("ui/package.json", '{"dependencies":{"@marko/runtime-tags":"6"}}');
    for (const name of ["b", "a"]) {
      const after = await read(name);
      assert.equal(after.extension, ".ts");
      assert.match(after.text, /reference types="@marko\/runtime-tags"/);
    }
  });

  it("finds tags added above a nested project when a template is read again", async () => {
    const request = serveInProcess();
    const fileName = path.join(dir, "app/index.marko");
    const content = "<a-tag/>\n";
    const read = async () =>
      (await request("transform", { fileName, content, projectHandle: "1" }))
        .text as string;
    write("package.json", '{ "name": "nested-project" }');
    write("app/tsconfig.json", "{}");
    write("app/index.marko", content);
    await request("initialize", { positionEncodings: ["utf-16"] });
    await request("openProject", {
      configFileName: path.join(dir, "app/tsconfig.json"),
      projectHandle: "1",
      compilerOptions: {},
    });

    await read();
    assert.doesNotMatch(await read(), /a-tag\.marko/);
    write("tags/a-tag.marko");
    assert.match(await read(), /a-tag\.marko/);
  });

  it("declares the compiler options it reads, so TypeScript redoes its transforms when they change", async () => {
    // A template in the build's output is read from the declaration beside it.
    const request = serveInProcess();
    const { compilerOptions: declared } = require(
      path.join(packageDir, "package.json"),
    ).typescript.contentMapper;
    await request("initialize", { positionEncodings: ["utf-16"] });
    for (const option of ["outDir", "declarationDir"]) {
      const fileName = path.join(dir, option, "x.marko");
      write(`${option}/x.marko`, "<div/>\n");
      write(`${option}/x.d.marko.ts`, "export {};\n");
      await request("openProject", {
        configFileName: path.join(dir, "tsconfig.json"),
        projectHandle: option,
        compilerOptions: { [option]: path.join(dir, option) },
      });
      const { text } = await request("transform", {
        fileName,
        content: "<div/>\n",
        projectHandle: option,
      });
      assert.match(text, /from "\.\/x\.d\.marko\.js"/);
      assert.ok(declared.includes(option), `declares ${option}`);
    }
  });

  it("reads templates from their source when declarations are emitted beside them", async () => {
    const request = serveInProcess();
    const srcDir = path.join(dir, "src");
    write("src/x.marko", "<div/>\n");
    write("src/x.d.marko.ts", "export {};\n");
    await request("initialize", { positionEncodings: ["utf-16"] });
    await request("openProject", {
      configFileName: path.join(dir, "tsconfig.json"),
      projectHandle: "1",
      compilerOptions: { rootDir: srcDir, declarationDir: srcDir },
    });
    const { text } = await request("transform", {
      fileName: path.join(srcDir, "x.marko"),
      content: "<div/>\n",
      projectHandle: "1",
    });
    assert.doesNotMatch(text, /x\.d\.marko\.js/);
    const { compilerOptions } = require(path.join(packageDir, "package.json"))
      .typescript.contentMapper;
    assert.ok(compilerOptions.includes("rootDir"));
  });

  it("reads a template from its source once the config includes it", async () => {
    // The editor reuses a template's transform until the identity changes.
    const request = serveInProcess();
    const fileName = path.join(dir, "lib/x.marko");
    const open = async (projectHandle: string) =>
      (
        await request("openProject", {
          configFileName: path.join(dir, "tsconfig.json"),
          projectHandle,
          compilerOptions: {},
        })
      ).configIdentity as string;
    const read = async (projectHandle: string) =>
      (
        await request("transform", {
          fileName,
          content: "<div/>\n",
          projectHandle,
        })
      ).text as string;
    write("lib/x.marko", "<div/>\n");
    write("lib/x.d.marko.ts", "export {};\n");
    write("tsconfig.json", JSON.stringify({ include: ["src"] }));
    await request("initialize", { positionEncodings: ["utf-16"] });

    const before = await open("1");
    assert.match(await read("1"), /x\.d\.marko\.js/);
    write("tsconfig.json", JSON.stringify({ include: ["src", "lib"] }));
    assert.notEqual(await open("2"), before);
    assert.doesNotMatch(await read("2"), /x\.d\.marko\.js/);
  });

  it("changes with the compiler a project's `marko` installs", async () => {
    // As pnpm installs it: not where the project resolves it itself.
    const compiler = "node_modules/marko/node_modules/@marko/compiler";
    const open = async () => {
      const request = runMapper();
      await request("initialize", { positionEncodings: ["utf-16"] });
      return (
        await request("openProject", {
          configFileName: path.join(dir, "tsconfig.json"),
          projectHandle: "1",
          compilerOptions: {},
        })
      ).configIdentity as string;
    };
    fs.unlinkSync(path.join(dir, "node_modules/marko"));
    write("node_modules/marko/package.json", '{ "version": "5.0.0" }');
    write(
      "node_modules/marko/translator.js",
      `module.exports = require(${JSON.stringify(require.resolve("marko/translator"))});`,
    );
    write(
      `${compiler}/project.js`,
      `module.exports = require(${JSON.stringify(require.resolve("@marko/compiler/project"))});`,
    );
    write(`${compiler}/package.json`, '{ "version": "5.0.0" }');
    const before = await open();
    write(`${compiler}/package.json`, '{ "version": "5.0.1" }');
    assert.notEqual(await open(), before);
  });

  it("finds the same compiler and types with or without NODE_PATH", async () => {
    // `NODE_PATH` can name every package a workspace installs, eg a compiler
    // other than the one the project's `marko` installs.
    const nodePath = path.join(dir, "elsewhere");
    // Types referenced from here would be an error: TypeScript cannot find them.
    write("elsewhere/@marko/run/package.json", '{ "version": "0.0.0" }');
    write("elsewhere/@marko/compiler/package.json", '{ "version": "0.0.0" }');
    write(
      "elsewhere/@marko/compiler/config.js",
      'throw new Error("Not the compiler `marko` installs");',
    );
    const read = async (nodePath?: string) => {
      const request = runMapper(nodePath);
      await request("initialize", { positionEncodings: ["utf-16"] });
      const { configIdentity } = await request("openProject", {
        configFileName: path.join(dir, "tsconfig.json"),
        projectHandle: "1",
        compilerOptions: {},
      });
      const { text, diagnostics } = await request("transform", {
        fileName: path.join(dir, "index.marko"),
        content: "<div/>\n",
        projectHandle: "1",
      });
      return { configIdentity, text, diagnostics };
    };
    const expected = await read();
    assert.ok(expected.text);
    assert.deepEqual(await read(nodePath), expected);
  });

  it("opens a project without loading Babel or the compile entry", async () => {
    // TypeScript starts a mapper for every build, even one with nothing to do.
    const mapper = spawn(
      process.execPath,
      [
        "-e",
        `process.on("exit", () => process.stderr.write(JSON.stringify(Object.keys(require.cache))));
        require(process.argv[1]);`,
        path.join(packageDir, "dist/content-mapper.js"),
      ],
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    mappers.push(mapper);
    let loaded = "";
    mapper.stderr.on("data", (chunk) => (loaded += chunk));
    await openProject(connect(mapper.stdin, mapper.stdout));
    mapper.stdin.end();
    await once(mapper, "exit");
    assert.deepEqual(
      (JSON.parse(loaded) as string[]).filter((file) =>
        /[/\\](?:@babel|@marko[/\\]compiler[/\\]dist[/\\](?:index|core|babel[^/\\]*)\.js)(?:[/\\]|$)/.test(
          file,
        ),
      ),
      [],
    );
  });

  it("resolves the compiler once for the directories that share an install", async () => {
    const Module = require("module");
    const resolveFilename = Module._resolveFilename;
    const request = serveInProcess();
    let resolved = 0;
    const read = async (dirName: string) => {
      const fileName = path.join(dir, dirName, "index.marko");
      write(path.relative(dir, fileName), "<div/>\n");
      Module._resolveFilename = function (id: string, ...rest: unknown[]) {
        if (id === "@marko/compiler/package.json") resolved++;
        return resolveFilename.call(this, id, ...rest);
      };
      try {
        await request("transform", {
          fileName,
          content: "<div/>\n",
          projectHandle: "1",
        });
      } finally {
        Module._resolveFilename = resolveFilename;
      }
      return resolved;
    };
    await openProject(request);

    const first = await read("src/a");
    assert.ok(first);
    assert.equal(await read("src/b"), first);
    assert.equal(await read("src/b/c"), first);
    // A directory installing its own Marko resolves its own.
    fs.mkdirSync(path.join(dir, "src/own/node_modules"), { recursive: true });
    fs.symlinkSync(
      markoDir,
      path.join(dir, "src/own/node_modules/marko"),
      "junction",
    );
    assert.equal(await read("src/own/d"), first * 2);
  });

  it("reports an unsupported direct compiler and recovers when it is removed", async () => {
    write(
      "node_modules/@marko/compiler/package.json",
      '{"name":"@marko/compiler","version":"5.0.0"}',
    );
    const request = runMapper();
    const read = async (projectHandle: string) => {
      const result = await request("openProject", {
        configFileName: path.join(dir, "tsconfig.json"),
        projectHandle,
        compilerOptions: {},
      });
      assert.ok(result.watchedFiles.includes(path.join(dir, "pnpm-lock.yaml")));
      return request("transform", {
        fileName: path.join(dir, "page.marko"),
        content: "<div/>",
        projectHandle,
      });
    };
    assert.match(
      (await read("1")).diagnostics[0].messageText,
      /requires @marko\/compiler\/project/,
    );
    fs.rmSync(path.join(dir, "node_modules/@marko/compiler"), {
      recursive: true,
    });
    assert.ok((await read("2")).text);
  });

  it("reports why a template could not be read", async () => {
    // TypeScript would only report that the transform failed.
    fs.rmSync(path.join(dir, "node_modules"), { recursive: true });
    const request = runMapper();
    await openProject(request);
    assert.deepEqual(
      await request("transform", {
        fileName: path.join(dir, "index.marko"),
        content: "<div/>\n",
        projectHandle: "1",
      }),
      {
        text: "",
        extension: ".ts",
        mappings: [],
        diagnostics: [
          {
            messageText: `Marko could not type check this template: Cannot find module "marko" from "${dir}": install it in the project.`,
            start: 0,
            length: 0,
            code: 1,
          },
        ],
      },
    );
  });

  it("imports tag types by package where that finds them, and otherwise by path", async () => {
    // As pnpm installs packages: in a store, linked into `node_modules` for
    // those a project depends on (or hoists).
    const store = "node_modules/.pnpm";
    const files = {
      hoisted: `${store}/hoisted@1.0.0/node_modules/hoisted/tags/a.d.marko`,
      other: `${store}/hoisted@2.0.0/node_modules/hoisted/tags/a.d.marko`,
      strict: `${store}/strict@1.0.0/node_modules/strict/tags/a.d.marko`,
    };
    for (const file of Object.values(files)) write(file);
    const stored = (name: string) =>
      path.join(dir, store, `${name}@1.0.0/node_modules/${name}`);
    const link = (from: string, to: string) => {
      fs.mkdirSync(path.dirname(path.join(dir, to)), { recursive: true });
      fs.symlinkSync(from, path.join(dir, to), "junction");
    };
    link(stored("hoisted"), "node_modules/hoisted");
    // pnpm links every package here too, which its bin shims (eg `mtc`'s) put
    // in `NODE_PATH`: TypeScript does not read it.
    const nodePath = path.join(dir, store, "node_modules");
    link(stored("strict"), `${store}/node_modules/strict`);
    link(
      path.dirname(
        createRequire(path.join(markoDir, "_.js")).resolve(
          "@marko/runtime-tags/package.json",
        ),
      ),
      `${store}/node_modules/@marko/runtime-tags`,
    );
    // Types named as a translator names its own tags': by the path they ship
    // at, or by package (marko 5's Tags API tags by `@marko/runtime-tags`,
    // which a project depending on `marko` alone cannot import in a strict
    // layout).
    write(
      "marko.json",
      JSON.stringify({
        ...Object.fromEntries(
          Object.entries(files).map(([name, file]) => [
            `<${name}-tag>`,
            { types: `./${file}` },
          ]),
        ),
        "<package-tag>": { types: "@marko/runtime-tags/tags/const.d.marko" },
      }),
    );
    const request = runMapper(nodePath);
    await openProject(request);
    const { text } = await request("transform", {
      fileName: path.join(dir, "index.marko"),
      content: [
        "<let/count=1/>",
        "<package-tag/>",
        ...Object.keys(files).map((name) => `<${name}-tag/>`),
      ].join("\n"),
      projectHandle: "1",
    });
    const [letTypes, packageTypes, ...imports] = Array.from(
      text.matchAll(/import\("([^"]*\.d\.marko)"\)/g),
      ([, specifier]) => specifier,
    );
    // Not another version, nor where the project has no such package.
    assert.deepEqual(imports, [
      "hoisted/tags/a.d.marko",
      `./${files.other}`,
      `./${files.strict}`,
    ]);
    // By a path that finds them: absolute where the project shares no
    // directory with them but the root (eg one in `/tmp`), else relative.
    for (const types of [letTypes, packageTypes]) {
      assert.ok(path.isAbsolute(types) || /^\.\.?\//.test(types), types);
      assert.ok(fs.existsSync(path.resolve(dir, types)), types);
    }
  });
});
