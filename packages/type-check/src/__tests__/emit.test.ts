import assert from "node:assert/strict";

import { spawnSync } from "child_process";
import fs from "fs";
import snapshot from "mocha-snap";
import os from "os";
import path from "path";
import { setTimeout } from "timers/promises";

import { resolveTypeScript } from "../run";
import { type Build, builds } from "./util/mtc";

const FIXTURE_DIR = path.join(__dirname, "fixtures");

for (const mtc of builds)
  for (const fixture of fs.readdirSync(FIXTURE_DIR)) {
    const fixtureDir = path.join(FIXTURE_DIR, fixture);
    if (!fs.statSync(fixtureDir).isDirectory()) continue;

    describe(`emit ${fixture} with ${mtc.name}`, () => {
      const outDir = path.join(fixtureDir, "dist");
      const tsconfig = path.join(fixtureDir, "tsconfig.json");
      const project = fs.existsSync(tsconfig)
        ? tsconfig
        : path.join(fixtureDir, "jsconfig.json");
      let build: Build;
      let emitted: string[];

      before(async function () {
        this.timeout(60000);
        // A previous run's `.tsbuildinfo` would have the build skip the project.
        fs.rmSync(outDir, { recursive: true, force: true });
        build = await mtc.build(fixtureDir, project);
        emitted = findFiles(outDir).filter(
          (file) => !file.endsWith(".tsbuildinfo"),
        );
      });

      it("emits its build", async () => {
        for (const file of emitted) {
          await snapshot(fs.readFileSync(file, "utf-8"), {
            file: path.relative(outDir, file),
            dir: fixtureDir,
          });
        }
      });

      it("reports the build", async () => {
        await snapshot(
          [
            `exit ${build.code}`,
            ...build.messages,
            emitted.map((file) => path.relative(fixtureDir, file)).join("\n"),
          ].join("\n\n"),
          { dir: fixtureDir },
        );
      });

      it("names in its declarations only what its reader has", function () {
        const declarations = emitted.filter((file) =>
          file.endsWith(".d.marko.ts"),
        );
        if (!declarations.length) this.skip();

        // Read by the reader's own tools and runtime: neither this package's
        // internals nor the methods of the runtime it was built with.
        for (const file of declarations) {
          const code = fs.readFileSync(file, "utf-8");
          for (const reg of [
            /\bMarko\._\b/,
            /__marko_internal/,
            /\b(?:render|renderSync|renderToString|stream|mount|createOut)\??\s*[:(<]/,
          ]) {
            assert.doesNotMatch(code, reg, path.relative(outDir, file));
          }
        }
      });

      it("emits declaration files that type check", async function () {
        const declarations = emitted.filter((file) =>
          file.endsWith(".d.marko"),
        );
        if (!declarations.length) this.skip();
        this.timeout(60000);

        // A `.d.marko` is itself a Marko file, so anything internal to the
        // extracted script that leaks into it shows up here as a syntax or
        // type error.
        const checkDir = path.join(outDir, "__recheck__");
        const checkSrcDir = path.join(checkDir, "src");
        fs.mkdirSync(checkSrcDir, { recursive: true });
        fs.copyFileSync(project, path.join(checkDir, path.basename(project)));
        for (const file of declarations) {
          fs.copyFileSync(file, path.join(checkSrcDir, path.basename(file)));
        }

        assert.deepEqual(
          await mtc.build(
            checkDir,
            path.join(checkDir, path.basename(project)),
          ),
          { code: 0, messages: [] },
        );
      });

      it("emits a package another project can type check against", function () {
        if (!emitted.some((file) => /(?<!\.d)\.marko$/.test(file))) this.skip();
        this.timeout(60000);

        // The emitted files stand in for a published package: its templates,
        // type stripped, are typed by the declarations beside them.
        const consumerDir = path.join(outDir, "__consumer__");
        let use = "";
        for (const file of emitted) {
          const name = path.relative(outDir, file).replaceAll(path.sep, "/");
          const pkgFile = path.join(consumerDir, "pkg", name);
          fs.mkdirSync(path.dirname(pkgFile), { recursive: true });
          fs.copyFileSync(file, pkgFile);
          if (/(?<!\.d)\.marko$/.test(name)) {
            const id = camel(name.slice(0, -6));
            use += `import ${id} from "./pkg/${name}";\nexport const ${id}Input: Marko.Input<typeof ${id}> = null!;\n`;
          }
        }

        fs.writeFileSync(path.join(consumerDir, "use.ts"), use);
        // And the fixture's own uses of the package, if it has them.
        const files = ["use.ts"];
        const usesDir = path.join(fixtureDir, "consumer");
        if (fs.existsSync(usesDir)) {
          for (const name of fs.readdirSync(usesDir)) {
            fs.copyFileSync(
              path.join(usesDir, name),
              path.join(consumerDir, name),
            );
            files.push(name);
          }
        }

        fs.writeFileSync(
          path.join(consumerDir, "tsconfig.json"),
          JSON.stringify({
            compilerOptions: {
              strict: true,
              noEmit: true,
              module: "preserve",
              moduleResolution: "bundler",
            },
            contentMappers: [
              { package: "@marko/language-tools", extensions: [".marko"] },
            ],
            files,
          }),
        );

        const { status, stdout } = spawnSync(
          process.execPath,
          [mtc.ts.bin, "-p", consumerDir, "--runExternalCode"],
          { encoding: "utf-8" },
        );
        assert.equal(stdout, "");
        assert.equal(status, 0);
      });

      it("rewrites no template when nothing changed, and cleans them", async function () {
        const templates = emitted.filter((file) =>
          /(?<!\.d)\.marko$/.test(file),
        );
        if (!templates.length) this.skip();
        this.timeout(60000);

        const writtenAt = templates.map((file) => fs.statSync(file).mtimeMs);
        assert.deepEqual(await mtc.build(fixtureDir, project), build);
        assert.deepEqual(
          templates.map((file) => fs.statSync(file).mtimeMs),
          writtenAt,
        );

        assert.equal((await mtc.build(fixtureDir, project, "--clean")).code, 0);
        assert.deepEqual(
          templates.filter((file) => fs.existsSync(file)),
          [],
        );
      });
    });
  }

for (const mtc of builds)
  describe(`mtc arguments with ${mtc.name}`, function () {
    this.timeout(60000);
    // A solution of two projects, each with a template.
    const dir = path.join(FIXTURE_DIR, "references");
    const [a, b] = ["a", "b"].map((name) => path.join(dir, name));
    const templates = ["a/a.marko", "b/b.marko"].map((file) =>
      path.join(dir, "dist", file),
    );
    const written = () => templates.filter((file) => fs.existsSync(file));
    const build = (...args: string[]) => mtc.build(dir, ...args);

    beforeEach(() => {
      fs.rmSync(path.join(dir, "dist"), { recursive: true, force: true });
    });

    it("rechecks unchanged templates when an imported taglib changes", async () => {
      const root = fs.mkdtempSync(path.join(__dirname, "incremental-"));
      const write = (file: string, text: string) =>
        fs.writeFileSync(path.join(root, file), text);
      try {
        fs.mkdirSync(path.join(root, "src"));
        fs.copyFileSync(
          path.join(FIXTURE_DIR, "emit/tsconfig.json"),
          path.join(root, "tsconfig.json"),
        );
        write("package.json", '{"name":"app"}');
        write("marko.json", '{"taglib-imports":["./extra.json"]}');
        write("src/index.marko", "<test-tag/>");
        write("src/card.marko", "<div/>");
        write(
          "src/other.marko",
          "export interface Input { required: string }\n<div/>",
        );
        write("extra.json", '{"<test-tag>":{"template":"./src/card.marko"}}');
        assert.equal((await mtc.build(root, root)).code, 0);
        write("extra.json", '{"<test-tag>":{"template":"./src/other.marko"}}');
        assert.notEqual((await mtc.build(root, root)).code, 0);
        write("extra.json", '{"<test-tag>":{"template":"./src/card.marko"}}');
        assert.equal((await mtc.build(root, root)).code, 0);
      } finally {
        fs.rmSync(root, { recursive: true, force: true });
      }
    });

    it("writes the templates of every project it is given", async () => {
      assert.equal((await build(a, b)).code, 0);
      assert.deepEqual(written(), templates);
    });

    it("takes a project after an option, or after -p", async () => {
      assert.equal((await build("--pretty", "false", a)).code, 0);
      assert.deepEqual(written(), templates.slice(0, 1));
      assert.equal((await build("-p", b)).code, 0);
      assert.deepEqual(written(), templates);
    });

    it("takes the options of the TypeScript 6 mtc", async () => {
      assert.equal((await build("-d", "condensed", a)).code, 0);
      assert.equal(
        (await build("--display=codeframe", `--project=${b}`)).code,
        0,
      );
      assert.deepEqual(written(), templates);
    });

    it("reads options in any case, as tsc does", async () => {
      assert.equal((await build(dir)).code, 0);
      assert.equal((await build(dir, "--CLEAN", "-D")).code, 0);
      assert.deepEqual(written(), templates);
      assert.equal((await build(dir, "--CLEAN")).code, 0);
      assert.deepEqual(written(), []);

      // With `--dry`, which TypeScript does not combine with `--watch`, so
      // that a watch mtc does not refuse ends anyway.
      const watch = await build(dir, "--Watch", "--dry");
      assert.equal(watch.code, 1);
      assert.match(watch.messages.join("\n"), /^mtc does not watch/);
    });

    it("leaves a referenced project that is not there to TypeScript", async () => {
      const { code } = await build(path.join(dir, "tsconfig.missing.json"));
      assert.notEqual(code, 0);
    });

    it("protects original templates and declarations during build and clean", async () => {
      const root = path.join(dir, "dist");
      fs.mkdirSync(root);
      const config = path.join(root, "tsconfig.json");
      for (const file of ["index.marko", "index.d.marko"]) {
        const source = path.join(root, file);
        const text = "export interface Input { count: number }\n";
        fs.writeFileSync(source, text);
        fs.writeFileSync(
          config,
          JSON.stringify({
            compilerOptions: {
              rootDir: ".",
              outDir: file === "index.marko" ? "." : "out",
              declaration: true,
              declarationDir: file === "index.marko" ? "types" : ".",
            },
            files: [file],
            contentMappers: [
              { package: "@marko/language-tools", extensions: [".marko"] },
            ],
          }),
        );
        for (const flag of ["--clean", "--force"]) {
          const result = await build(config, flag);
          assert.equal(result.code, 1);
          assert.match(result.messages.join("\n"), /would overwrite/);
          assert.equal(fs.readFileSync(source, "utf8"), text);
        }
      }
    });

    it("writes no template with --dry", async () => {
      // Without declarations, its templates would be written once TypeScript
      // exits cleanly, as a dry build does.
      const project = path.join(FIXTURE_DIR, "no-emit-on-error");
      const outDir = path.join(project, "dist");
      fs.rmSync(outDir, { recursive: true, force: true });
      const { code } = await mtc.build(project, project, "--dry");
      assert.equal(code, 0);
      assert.deepEqual(findFiles(outDir), []);
    });
  });

for (const mtc of builds)
  describe(`mtc outputs with ${mtc.name}`, function () {
    this.timeout(60000);
    const contentMappers = [
      { package: "@marko/language-tools", extensions: [".marko"] },
    ];
    const old = "export interface Input { a: string }\n<b>OLD ${input.a}</b>\n";
    const edited = old.replace("OLD", "NEW");
    const mapped = { module: "preserve", moduleResolution: "bundler" };
    let root: string;
    const resolve = (file: string) => path.join(root, file);
    const read = (file: string) =>
      fs.existsSync(resolve(file))
        ? fs.readFileSync(resolve(file), "utf-8")
        : undefined;
    const write = (file: string, content: string | object) => {
      fs.mkdirSync(path.dirname(resolve(file)), { recursive: true });
      fs.writeFileSync(
        resolve(file),
        typeof content === "string" ? content : JSON.stringify(content),
      );
    };
    /** Writes over a file with a later time than anything built so far. */
    const edit = (file: string, content: string) => {
      write(file, content);
      const later = new Date(Date.now() + 5);
      fs.utimesSync(resolve(file), later, later);
      while (Date.now() <= later.getTime());
    };
    const config = (
      compilerOptions: object,
      rest: object = { include: ["src"] },
    ) => ({
      compilerOptions: {
        strict: true,
        ...mapped,
        rootDir: "src",
        outDir: "dist",
        ...compilerOptions,
      },
      contentMappers,
      ...rest,
    });
    const build = (...args: string[]) =>
      mtc.build(root, ...(args[0]?.[0] === "-" ? [root, ...args] : args));

    beforeEach(() => {
      root = fs.mkdtempSync(path.join(__dirname, "outputs-"));
    });
    afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

    it("checks a template again when only `@marko/run`'s route types change", async () => {
      const run = "node_modules/@marko/run/";
      write(`${run}package.json`, { name: "@marko/run", types: "index.d.ts" });
      write(
        `${run}index.d.ts`,
        "export interface App {}\ndeclare global { namespace Run { type Context = Marko.Global; function href(path: keyof App): string; } }\n",
      );
      write(
        "tsconfig.json",
        config({ incremental: true }, { include: ["src"] }),
      );
      write("src/link.marko", '<a href=Run.href("/about")>About</a>\n');
      const codes = [];
      for (const route of ["/", "/about", "/"]) {
        edit(
          "src/routes.d.ts",
          `import type {} from "@marko/run";\ndeclare module "@marko/run" { interface App { "${route}": 1 } }\n`,
        );
        codes.push((await build(root)).code);
      }
      // TypeScript exits with 2 for the link to a page that is not there.
      assert.deepEqual(codes, [2, 0, 2]);
    });

    for (const flag of ["--clean", "--force"]) {
      it(`keeps sources its output links to with ${flag}`, async () => {
        write("tsconfig.json", config({ outDir: "linked" }));
        write("src/page.marko", old);
        fs.symlinkSync(resolve("src"), resolve("linked"), "junction");
        assert.equal((await build(flag)).code, 1);
        assert.equal(read("src/page.marko"), old);

        fs.unlinkSync(resolve("linked"));
        fs.mkdirSync(resolve("linked"));
        fs.linkSync(resolve("src/page.marko"), resolve("linked/page.marko"));
        assert.equal((await build(flag)).code, 0);
        assert.equal(read("src/page.marko"), old);
      });

      it(`keeps imported sources in its output with ${flag}`, async () => {
        const other =
          "export interface Input { b: number }\n<i>${input.b}</i>\n";
        write("src/page.marko", "<b/>");
        // By a script, a template, its declaration, its component and a tag.
        for (const [outDir, file, content] of [
          ["src/out", "src/a.ts", 'export * from "./out/page.marko";\n'],
          [
            "src/out",
            "src/a.marko",
            'import Page from "./out/page.marko";\n<Page b=1/>\n',
          ],
          [
            "src/out",
            "src/a.marko",
            "<const/a=(() => import(/* a */ `./out/page.marko`))/>\n",
          ],
          [
            "src/out",
            "src/a.marko",
            "import Page /* from ' */ from \"./out/page.marko\"; // '\n<Page b=1/>\n",
          ],
          [
            "src/out",
            "src/a.marko",
            'import Page from "./out/pa\\\nge.marko"\n<Page b=1/>\n',
          ],
          [
            "src/out",
            "src/a.d.marko",
            'export type { Input } from "./out/page.marko";\n',
          ],
          [
            "src/out",
            "src/a.component.ts",
            'import type Page from "./out/page.marko";\nexport default class { page?: typeof Page }\n',
          ],
          ["src/components", "src/a.marko", "<page b=1/>\n"],
        ]) {
          write(
            "tsconfig.json",
            config(
              { outDir },
              {
                files: [
                  "src/page.marko",
                  file.replace(/a\.(?:d\.marko|component\.ts)$/, "a.marko"),
                ],
              },
            ),
          );
          write("src/a.marko", "<b/>\n");
          write(`${outDir}/page.marko`, other);
          write(file, content);
          const { code, messages } = await build(flag);
          assert.equal(code, 1, file + content);
          assert.match(messages.join("\n"), /would overwrite/);
          assert.equal(read(`${outDir}/page.marko`), other);
          fs.rmSync(resolve(file));
          fs.rmSync(resolve(outDir), { recursive: true });
        }
      });
    }

    for (const flag of ["--clean", "--force"]) {
      it(`keeps a package's tags that \`paths\` has in its output with ${flag}`, async () => {
        write("package.json", { dependencies: { marko: "*", pkg: "*" } });
        write("node_modules/pkg/package.json", {
          name: "pkg",
          version: "1.0.0",
        });
        write("node_modules/pkg/marko.json", {
          "<my-child>": { template: "./page.marko" },
          "<ui:child>": { template: "./page.marko" },
        });
        write("node_modules/pkg/page.marko", "<div/>\n");
        write(
          "tsconfig.json",
          config(
            { outDir: "src/out", paths: { "pkg/*": ["./src/out/*"] } },
            { files: ["src/page.marko"] },
          ),
        );
        write("src/out/page.marko", old);
        for (const tag of ["<my-child/>", "<ui:child/>", "<my-child:=a/>"]) {
          write("src/page.marko", `<let/a=""/>\n${tag}\n`);
          const { code, messages } = await build(flag);
          assert.equal(code, 1, tag);
          assert.match(messages.join("\n"), /would overwrite/);
          assert.equal(read("src/out/page.marko"), old);
        }
      });
    }

    it("takes no import from a comment", async () => {
      write(
        "tsconfig.json",
        config({ outDir: "src/out" }, { files: ["src/page.marko"] }),
      );
      write(
        "src/page.marko",
        '// import "./out/page.marko"; import "./unused.marko";\n<b/>\n',
      );
      write("src/unused.marko", "<b/>\n");
      for (const args of [[], ["--force"], ["--clean"]]) {
        assert.equal((await build(root, ...args)).code, 0);
        assert.equal(read("src/out/unused.marko"), undefined);
        assert.equal(!!read("src/out/page.marko"), args[0] !== "--clean");
      }
    });

    it("ships the templates a project only imports", async () => {
      write(
        "tsconfig.json",
        config({ declaration: true }, { files: ["src/page.marko"] }),
      );
      write(
        "src/page.marko",
        'import Child from "./child.marko";\n<Child a="x"/>\n',
      );
      write("src/child.marko", old);
      assert.equal((await build("--force")).code, 0);
      assert.match(read("dist/child.d.marko.ts")!, /a: string/);
      assert.match(read("dist/child.marko")!, /OLD/);
    });

    it("types and ships an excluded template by its own declaration", async () => {
      const declaration =
        'export interface Input { a: "x" }\ndeclare const _default: Marko.Template<Input>;\nexport default _default;\n';
      write("src/vendor/child.marko", "<b>${input.b}</b>\n");
      write("src/vendor/child.d.marko.ts", declaration);
      write(
        "src/page.marko",
        'import Child from "./vendor/child.marko";\n<Child a="x"/>\n',
      );
      for (const files of [
        { include: ["src"], exclude: ["src/vendor"] },
        { include: ["src/*.marko"] },
        { files: ["src/page.marko"] },
      ]) {
        write("tsconfig.json", config({ declaration: true }, files));
        // The second build replaces what the first one wrote.
        for (const args of [[], ["--force"]]) {
          assert.deepEqual(await build(root, ...args), {
            code: 0,
            messages: [],
          });
          assert.match(read("dist/vendor/child.marko")!, /input\.b/);
          assert.equal(read("dist/vendor/child.d.marko.ts"), declaration);
        }
        assert.equal((await build("--clean")).code, 0);
        assert.deepEqual(findFiles(resolve("dist")), []);
        assert.equal((await build("--emitDeclarationOnly")).code, 0);
        assert.equal(read("dist/vendor/child.d.marko.ts"), declaration);
        assert.equal(read("dist/vendor/child.marko"), undefined);
        assert.equal((await build("--clean")).code, 0);
      }
      write("src/page.marko", read("src/page.marko")!.replace('"x"', '"y"'));
      assert.notEqual((await build("--force")).code, 0);
    });

    it("keeps a declaration written by hand where its own would go", async () => {
      const declaration =
        "export interface Input { b: number }\ndeclare const Input: Marko.Template<Input>;\nexport default Input;\n";
      write("vendor/child.marko", "<b/>");
      write("vendor/child.d.marko.ts", declaration);
      write(
        "src/page.marko",
        'import Child from "../vendor/child.marko";\n<Child b=1/>\n',
      );
      write(
        "tsconfig.json",
        config(
          { declaration: true, declarationDir: ".", rootDir: "." },
          { include: ["src"], exclude: ["**/*.d.marko.ts"] },
        ),
      );
      assert.equal((await build("--clean")).code, 0);
      assert.equal(read("vendor/child.d.marko.ts"), declaration);
    });

    it("leaves a referenced project's templates to it", async () => {
      write("lib/package.json", {
        name: "lib",
        exports: { "./*": "./dist/*" },
      });
      write("lib/tsconfig.json", config({ composite: true }));
      write("lib/src/child.marko", old);
      fs.mkdirSync(resolve("node_modules"));
      fs.symlinkSync(resolve("lib"), resolve("node_modules/lib"), "junction");
      write(
        "tsconfig.json",
        config(
          { declaration: true, rootDir: ".", allowArbitraryExtensions: true },
          { include: ["src"], references: [{ path: "./lib" }] },
        ),
      );
      write(
        "src/page.marko",
        'import Child from "../lib/src/child.marko";\nimport Linked from "lib/child.marko";\n<Child a="x"/><Linked a="x"/>\n',
      );
      // The second build reads what the first one wrote.
      for (const args of [[], ["--force"]]) {
        assert.deepEqual(await build(root, ...args), { code: 0, messages: [] });
        assert.match(read("lib/dist/child.marko")!, /OLD/);
        assert.deepEqual(
          findFiles(resolve("dist")).filter((file) =>
            /marko/.test(path.basename(file)),
          ),
          ["dist/src/page.d.marko.ts", "dist/src/page.marko"].map(resolve),
        );
      }
    });

    it("reads a template as its own project does, whichever is read first", async () => {
      write("package.json", {});
      for (const name of ["a", "b"]) {
        write(`${name}/pnpm-lock.yaml`, "lockfileVersion: 9");
        write(
          `${name}/tsconfig.json`,
          config(
            { rootDir: "..", outDir: "../dist" },
            { files: ["page.marko", "shared.marko"] },
          ),
        );
        write(
          `${name}/page.marko`,
          'import Shared from "lib/shared.marko"\n<Shared/>\n',
        );
        write(
          `${name}/shared.marko`,
          'import Part from "./part.marko"\n<Part/>\n',
        );
        write(`${name}/part.marko`, "<div/>\n");
        // Read in place of the template by the project that does not have it.
        write(
          `${name}/shared.d.marko.ts`,
          "declare const _default: Marko.Template<{}>;\nexport default _default;\n",
        );
      }
      fs.mkdirSync(resolve("node_modules"));
      fs.symlinkSync(resolve("a"), resolve("node_modules/lib"), "junction");
      for (const names of [
        ["a", "b"],
        ["b", "a"],
      ]) {
        fs.rmSync(resolve("dist"), { recursive: true, force: true });
        const { code } = await build(...names.map(resolve), "--force");
        assert.equal(code, 0);
        for (const name of names) assert.ok(read(`dist/${name}/part.marko`));
      }
    });

    it("builds what a config with only references names, in any file", async () => {
      write("tsconfig.json", {
        files: [],
        references: [{ path: "./config/app.json" }],
      });
      write(
        "config/app.json",
        config(
          { declaration: true, rootDir: "../src", outDir: "../dist" },
          { include: ["../src"] },
        ),
      );
      write("src/page.marko", old);
      assert.deepEqual(await build(root), { code: 0, messages: [] });
      assert.match(read("dist/page.marko")!, /OLD/);
    });

    it("checks the built tags of a linked package", async () => {
      const lib = { declaration: true, composite: true };
      write("package.json", { name: "app", dependencies: { lib: "1" } });
      write("lib/package.json", { name: "lib" });
      write("lib/marko.json", { exports: "./dist" });
      write("lib/tsconfig.json", config(lib));
      write("lib/src/child.marko", old);
      fs.mkdirSync(resolve("node_modules"));
      fs.symlinkSync(resolve("lib"), resolve("node_modules/lib"), "junction");
      const references = [{ path: "./lib" }];
      const page = (value: string) => {
        write("src/page.marko", `<child a=${value}/>\n`);
      };
      for (const [rest, pkg] of [
        [{ references }, { name: "lib" }],
        [{}, { name: "lib" }],
        // Where TypeScript does not find the template by the package's name.
        [{ references }, { name: "lib", exports: {} }],
        [{}, { name: "lib", exports: {} }],
      ] as const) {
        write("lib/package.json", pkg);
        write("tsconfig.json", config(lib, { include: ["src"], ...rest }));
        // On a first build, which finds nothing of the package built.
        if ("references" in rest) {
          for (const dir of ["dist", "lib/dist"])
            fs.rmSync(resolve(dir), { recursive: true, force: true });
        }
        page("1");
        assert.notEqual((await build("--force")).code, 0);
        page('"x"');
        assert.deepEqual(await build("--force"), { code: 0, messages: [] });
        assert.match(read("lib/dist/child.marko")!, /OLD/);
      }
      // One that fails to build leaves nothing for the next to find.
      write("lib/package.json", { name: "lib" });
      write("lib/tsconfig.json", config({ ...lib, noEmitOnError: true }));
      write("tsconfig.json", config(lib, { include: ["src"], references }));
      write("lib/src/wrong.ts", 'export const wrong: number = "x";\n');
      fs.rmSync(resolve("lib/dist"), { recursive: true });
      assert.notEqual((await build("--force")).code, 0);
      assert.equal(read("lib/dist/child.marko"), undefined);
      assert.equal(read("lib/dist/child.d.marko.ts"), undefined);
    });

    it("reads a package written by older tools", async () => {
      write("node_modules/dep/package.json", { name: "dep" });
      write("node_modules/dep/x.marko", "<div/>\n");
      write(
        "node_modules/dep/x.d.marko",
        "export interface Input { a: string }\n<const/x=1 as unknown as Marko._.Removed/>\n",
      );
      write("tsconfig.json", config({ declaration: true }));
      const page = (value: string) =>
        write(
          "src/page.marko",
          `import Child from "dep/x.marko";\n<Child a=${value}/>\n`,
        );
      page('"x"');
      assert.deepEqual(await build("--force"), { code: 0, messages: [] });
      page("1");
      assert.notEqual((await build("--force")).code, 0);
    });

    it("emits declarations in a project of ES modules", async () => {
      write("package.json", { type: "module" });
      write("tsconfig.json", config({ declaration: true, rootDir: "." }));
      // Its package has no `type`, where `dist` has the project's.
      write("node_modules/dep/package.json", { name: "dep" });
      write("node_modules/dep/x.marko", "<div/>\n");
      write("src/page.marko", 'import X from "dep/x.marko";\n<X/>\n');
      assert.deepEqual(await build("--force"), { code: 0, messages: [] });
      assert.ok(read("dist/src/page.d.marko.ts"));
      // TypeScript checks the format of what it would emit, too.
      write("tsconfig.json", config({ rootDir: ".", noEmit: true }));
      assert.deepEqual(await build("--force"), { code: 0, messages: [] });
    });

    it("says when a template's JavaScript is not emitted", async () => {
      write("src/page.marko", old);
      write("src/page.style.js", "export {};\n");
      write("tsconfig.json", config({ declaration: true }));
      const { code, messages } = await build("--force");
      assert.equal(code, 0);
      assert.match(messages.join("\n"), /page\.style\.js.*"allowJs": true/);
      write("tsconfig.json", config({ declaration: true, allowJs: true }));
      assert.deepEqual(await build("--force"), { code: 0, messages: [] });
      assert.ok(read("dist/page.style.js"));
    });

    it("checks a tag's input without strict null checks", async () => {
      write(
        "tsconfig.json",
        config({ declaration: true, strictNullChecks: false }),
      );
      const page = (args: string) =>
        write(
          "src/page.marko",
          `<define/Pair|a: number, b: string|>\${a} \${b}</define>\n<Pair(${args})/>\n`,
        );
      page('1, "b"');
      assert.deepEqual(await build("--force"), { code: 0, messages: [] });
      page("1");
      assert.equal((await build("--force")).code, 2);

      write(
        "src/format.marko",
        "export interface Input<T> { value: T; format: (value: T) => string }\n<b>${input.format(input.value)}</b>\n",
      );
      const price = (amount: string) =>
        write(
          "src/page.marko",
          `import Format from "./format.marko";
export interface Input { price: Marko.Body<[{ amount?: number } | { label: string }]>; content?: Marko.Body; icon?: Marko.Template<{ size?: number }>; show?: boolean }
<define/Welcome>Welcome</define>
<define/Panel|{ content }: { content: Marko.Body<[number]> }|><\${content}(1)/></define>
<Panel|count|>\${count.toFixed()}</Panel>
<\${input.show && Welcome}>Guest</>
<Format value=1 format=(value => value.toFixed())/>
<\${input.content}>Fallback</>
<const/Icon=input.icon/>
<Icon size=16>Fallback</Icon>
<\${input.price} amount=${amount}/>
`,
        );
      price("1");
      assert.deepEqual(await build("--force"), { code: 0, messages: [] });
      price('"1"');
      assert.equal((await build("--force")).code, 2);
    });

    it("rewrites a template whose declaration did not change", async () => {
      write("lib/tsconfig.json", config({ composite: true }));
      write(
        "tsconfig.json",
        config(
          { composite: true },
          { include: ["src"], references: [{ path: "./lib" }] },
        ),
      );
      for (const file of ["src/page.marko", "lib/src/page.marko"])
        write(file, old);
      assert.equal((await build("--force")).code, 0);
      for (const file of ["src/page.marko", "lib/src/page.marko"])
        edit(file, edited);
      assert.equal((await build("--verbose", "false")).code, 0);
      assert.match(read("dist/page.marko")!, /NEW/);
      assert.match(read("lib/dist/page.marko")!, /NEW/);
    });

    it("rebuilds templates with their declarations beside them", async () => {
      write(
        "tsconfig.json",
        config(
          { declaration: true, declarationDir: "src" },
          { include: ["src"], exclude: ["**/*.d.marko.ts"] },
        ),
      );
      write("src/page.marko", old);
      assert.equal((await build("--force")).code, 0);
      assert.match(read("src/page.d.marko.ts")!, /a: string/);
      edit("src/page.marko", old.replace(/\ba\b/g, "c"));
      assert.equal((await build("--verbose", "false")).code, 0);
      assert.match(read("src/page.d.marko.ts")!, /c: string/);
    });

    it("rewrites a template replaced by one modified earlier", async () => {
      // As a copy that keeps modification times does.
      write("tsconfig.json", config({ declaration: true }));
      write("src/page.marko", old);
      assert.equal((await build("--force")).code, 0);
      // Some file systems tell times apart only this far.
      await setTimeout(20);
      write("next.marko", edited);
      fs.utimesSync(resolve("next.marko"), new Date(0), new Date(0));
      fs.renameSync(resolve("next.marko"), resolve("src/page.marko"));
      write("src/index.ts", "export {};\n");
      assert.equal((await build("--verbose", "false")).code, 0);
      assert.match(read("dist/page.marko")!, /NEW/);
    });

    it("writes templates when an option turns off the config's", async () => {
      write("src/page.marko", old);
      for (const option of ["noEmit", "emitDeclarationOnly"]) {
        write("tsconfig.json", config({ declaration: true, [option]: true }));
        assert.equal((await build("--force")).code, 0);
        assert.equal(read("dist/page.marko"), undefined);
        assert.equal((await build("--force", `--${option}`, "false")).code, 0);
        assert.match(read("dist/page.marko")!, /OLD/);
        fs.rmSync(resolve("dist"), { recursive: true });
      }
    });

    it("refuses projects that write the same file", async () => {
      const other = old.replace("a: string", "a: number");
      write(
        "a/tsconfig.json",
        config({ declaration: true, outDir: "../dist" }),
      );
      write("a/src/page.marko", old);
      write(
        "b/tsconfig.json",
        config({ declaration: true, outDir: "../dist" }),
      );
      write("b/src/page.marko", other);
      const both = await build(resolve("a"), resolve("b"));
      assert.equal(both.code, 1);
      assert.match(both.messages.join("\n"), /would both write/);
      assert.equal(read("dist/page.marko"), undefined);

      // Only their declarations.
      for (const name of ["a", "b"]) {
        write(
          `${name}/tsconfig.json`,
          config({ declaration: true, declarationDir: "../types" }),
        );
      }
      assert.equal((await build(resolve("a"), resolve("b"))).code, 1);

      // The same source twice is no conflict.
      write("a/tsconfig.json", config({ declaration: true }));
      write("a/tsconfig.other.json", config({ declaration: true }));
      assert.equal(
        (await build(resolve("a"), resolve("a/tsconfig.other.json"))).code,
        0,
      );
    });

    it("changes nothing when TypeScript refuses its options", async () => {
      write("tsconfig.json", config({}));
      write("src/page.marko", old);
      assert.equal((await build("--force")).code, 0);
      edit("src/page.marko", edited);
      assert.notEqual((await build("--clean", "--badoption")).code, 0);
      assert.match(read("dist/page.marko")!, /OLD/);
      assert.notEqual((await build("--noEmitOnError")).code, 0);
      assert.match(read("dist/page.marko")!, /OLD/);
    });

    it("ships declarations when an option, or the config, asks for them", async () => {
      write("src/card.marko", old);
      write("src/card.d.marko", "export interface Input { a: string }\n");
      const files = (declaration: boolean) =>
        ["dist/card.marko"]
          .concat(declaration ? "dist/card.d.marko" : [])
          .map(resolve)
          .sort();
      for (const declaration of [true, false]) {
        write("tsconfig.json", config({ declaration: !declaration }));
        const { code, messages } = await build(
          "--declaration",
          `${declaration}`,
        );
        assert.equal(code, 0);
        assert.equal(messages.length, declaration ? 0 : 1);
        assert.deepEqual(
          findFiles(resolve("dist")).filter((file) => /marko$/.test(file)),
          files(declaration),
        );
        fs.rmSync(resolve("dist"), { recursive: true });
      }
    });

    it("keeps an edited declaration from a build that emits nothing", async () => {
      const declaration =
        "export interface Input { a: string }\ndeclare const _default: Marko.Template<Input>;\nexport default _default;\n";
      write(
        "tsconfig.json",
        config(
          { declaration: true, noEmitOnError: true },
          { files: ["src/page.marko"] },
        ),
      );
      write("src/vendor/child.marko", old);
      write("src/vendor/child.d.marko.ts", declaration);
      const page =
        'import Child from "./vendor/child.marko";\n<Child a="x"/>\n';
      write("src/page.marko", page);
      assert.equal((await build("--force")).code, 0);
      edit("src/vendor/child.d.marko.ts", declaration.replace("a:", "b:"));
      edit("src/page.marko", page.replace("a=", "c="));
      assert.notEqual((await build("--verbose", "false")).code, 0);
      assert.equal(read("dist/vendor/child.d.marko.ts"), declaration);
      edit("src/page.marko", page.replace("a=", "b="));
      assert.equal((await build("--verbose", "false")).code, 0);
      assert.match(read("dist/vendor/child.d.marko.ts")!, /b: string/);
    });

    it("writes no template of a project TypeScript skipped", async () => {
      write("lib/tsconfig.json", config({ composite: true }));
      write("lib/src/index.ts", "export const value: string = 1;\n");
      write(
        "tsconfig.json",
        config({}, { include: ["src"], references: [{ path: "./lib" }] }),
      );
      write("src/index.ts", "export {};\n");
      write("src/page.marko", old);
      assert.notEqual((await build("--stopBuildOnErrors")).code, 0);
      assert.deepEqual(findFiles(resolve("dist")), []);
    });

    it("writes the templates of a project beside one that fails", async () => {
      write("lib/tsconfig.json", config({ composite: true }));
      write("lib/src/page.marko", old);
      write(
        "tsconfig.json",
        config(
          { noEmitOnError: true },
          { include: ["src"], references: [{ path: "./lib" }] },
        ),
      );
      write("src/index.ts", "export const value: string = 1;\n");
      write("src/page.marko", old);
      assert.notEqual((await build("--force")).code, 0);
      assert.match(read("lib/dist/page.marko")!, /OLD/);
      assert.equal(read("dist/page.marko"), undefined);
      edit("lib/src/page.marko", edited);
      assert.notEqual((await build("--verbose", "false")).code, 0);
      assert.match(read("lib/dist/page.marko")!, /NEW/);
    });
  });

describe("mtc command", function () {
  this.timeout(60000);
  const cli = (cwd: string, ...args: string[]) =>
    spawnSync(
      process.execPath,
      ["--import", "tsx", path.join(__dirname, "../cli.ts"), ...args],
      { cwd, encoding: "utf-8" },
    );

  it("reports the packages a build uses with -v", () => {
    const { status, stdout } = cli(path.join(FIXTURE_DIR, "emit"), "-v");
    assert.equal(status, 0);
    assert.match(
      stdout,
      /^@marko\/type-check v\S+, marko v5\.\S+, @marko\/compiler v\S+, typescript v7\.\S+, tsrs v\S+\n$/,
    );
  });

  it("only shows its help wherever that is asked for", () => {
    const dir = path.join(FIXTURE_DIR, "emit");
    for (const help of ["--help", "-help", "-H"]) {
      const { status, stdout } = cli(dir, "--clean", help);
      assert.equal(status, 0);
      assert.match(stdout, /^Usage: mtc/);
    }
  });

  it("builds the project it is in, exiting with the build's code", () => {
    const dir = path.join(FIXTURE_DIR, "no-emit-on-error");
    const { status, stdout } = cli(dir);
    assert.match(stdout, /error TS\d+/);
    assert.notEqual(status, 0);
    assert.equal(cli(dir, "--clean").status, 0);
  });
});

describe("resolveTypeScript", () => {
  let dir: string;
  const install = (id: string, version: string, name = id) => {
    const pkgDir = path.join(dir, "node_modules", id);
    fs.mkdirSync(pkgDir, { recursive: true });
    fs.writeFileSync(
      path.join(pkgDir, "package.json"),
      JSON.stringify({ name, version }),
    );
  };
  const resolve = () => resolveTypeScript(undefined, dir)?.name;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "mtc-resolve-"));
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it("prefers the project's tsrs to its typescript", () => {
    install("typescript", "7.1.2");
    install("tsrs", "7.1.0");
    assert.equal(resolve(), "tsrs");
  });

  it("builds with tsrs beside a typescript for other tools", () => {
    install("typescript", "6.0.3");
    install("tsrs", "7.1.0");
    assert.equal(resolve(), "tsrs");
  });

  it("builds with TypeScript 7 installed as TypeScript has it beside 6", () => {
    install("typescript", "6.0.2", "@typescript/typescript6");
    install("@typescript/native", "7.1.2", "typescript");
    const found = resolveTypeScript(undefined, dir);
    assert.equal(found?.name, "typescript");
    assert.equal(
      found.dir,
      path.join(dir, "node_modules", "@typescript/native"),
    );
  });

  it("falls back to TypeScript when tsrs is too old", () => {
    install("typescript", "7.1.2");
    install("tsrs", "0.23.0");
    assert.equal(resolve(), "typescript");
  });

  it("requires a stable release of TypeScript or tsrs from 7.1", () => {
    install("typescript", "7.1.1-rc");
    install("tsrs", "7.1.0-rc.5");
    assert.equal(resolve(), undefined);
  });

  it("uses the package it is given", () => {
    install("tsrs", "7.1.0");
    install("typescript", "7.1.2");
    const given = resolveTypeScript(
      path.join(dir, "node_modules", "typescript"),
      dir,
    );
    assert.equal(given?.name, "typescript");
    assert.equal(given?.bin, path.join(dir, "node_modules/typescript/bin/tsc"));
  });
});

function camel(name: string) {
  return `Template_${name.replace(/\W/g, "_")}`;
}

function findFiles(dir: string): string[] {
  const files: string[] = [];
  if (fs.existsSync(dir)) {
    for (const entry of fs.readdirSync(dir)) {
      const file = path.join(dir, entry);
      if (fs.statSync(file).isDirectory()) {
        if (entry !== "__recheck__" && entry !== "__consumer__") {
          files.push(...findFiles(file));
        }
      } else {
        files.push(file);
      }
    }
  }

  return files.sort();
}
