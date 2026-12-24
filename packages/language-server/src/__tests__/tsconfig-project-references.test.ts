import assert from "node:assert/strict";

import { Project } from "@marko/language-tools";
import fs from "fs";
import os from "os";
import path from "path";
import { URI } from "vscode-uri";

import { documents } from "../service";
import ScriptPlugin, { getTSProject } from "../service/script";

Project.setDefaultTypePaths({
  internalTypesFile:
    require.resolve("@marko/language-tools/marko.internal.d.ts"),
  markoTypesFile: require.resolve("marko/index.d.ts"),
});

const compilerOptions = {
  module: "ESNext",
  moduleResolution: "bundler",
  noEmit: true,
  outDir: "dist",
  strict: true,
  target: "ESNext",
};

const greeting = `export interface Input {
  name: string;
}

<p>Hello \${input.nmae}</p>
`;

describe("a tsconfig with project references", () => {
  for (const [name, content] of Object.entries({
    "that is missing": undefined,
    "that cannot be parsed": "{ not json",
    "with a broken include": `{ "include": false,`,
    "with a null reference": { files: [], references: [null] },
    "with references that are not a list": { files: [], references: false },
  })) {
    it(`skips a config ${name} beside the template's own`, async () => {
      const dir = createProject({
        "tsconfig.json": {
          files: [],
          references: [
            {},
            { path: "./tsconfig.broken.json" },
            { path: "./tsconfig.app.json" },
          ],
        },
        "tsconfig.broken.json": content,
        "tsconfig.app.json": { include: ["src/**/*"], compilerOptions },
        "src/greeting.marko": greeting,
      });

      const project = getTSProject(path.join(dir, "src/greeting.marko"));
      assert.equal(project.host.getCompilationSettings().strict, true);
      assert.deepEqual(await check(dir, "src/greeting.marko"), [2339]);
    });
  }

  it("does not loop forever on circular references", () => {
    const dir = createProject({
      "tsconfig.json": {
        files: [],
        references: [{ path: "./tsconfig.app.json" }],
      },
      "tsconfig.app.json": {
        include: ["src/**/*"],
        compilerOptions,
        references: [{ path: "./tsconfig.json" }],
      },
      "src/greeting.marko": greeting,
    });

    // Finding the project must end. Its diagnostics are not checked, since
    // TypeScript does not support circular references and reports none here.
    const project = getTSProject(path.join(dir, "src/greeting.marko"));
    // Only the app's config is strict.
    assert.equal(project.host.getCompilationSettings().strict, true);
  });

  it("uses a config that has a null reference", async () => {
    const dir = createProject({
      "tsconfig.json": {
        files: [],
        references: [{ path: "./tsconfig.app.json" }],
      },
      "tsconfig.app.json": {
        include: ["src/**/*"],
        compilerOptions,
        references: [null],
      },
      "src/greeting.marko": greeting,
    });

    assert.deepEqual(await check(dir, "src/greeting.marko"), [2339]);
  });

  it("uses a config that is missing a comma", async () => {
    const dir = createProject({
      "tsconfig.json": {
        files: [],
        references: [{ path: "./tsconfig.app.json" }],
      },
      "tsconfig.app.json": `{ "include": ["src/**/*"] "compilerOptions": { "strict": true } }`,
      "src/greeting.marko": greeting,
    });

    assert.deepEqual(await check(dir, "src/greeting.marko"), [2339]);
  });

  it("sees a config that changed", () => {
    const dir = createProject({
      "tsconfig.json": { files: [] },
      "tsconfig.app.json": { include: ["src/**/*"], compilerOptions },
      "src/greeting.marko": greeting,
    });
    const file = path.join(dir, "src/greeting.marko");
    const root = getTSProject(file);
    assert.equal(getTSProject(file), root);

    fs.writeFileSync(
      path.join(dir, "tsconfig.json"),
      JSON.stringify({
        files: [],
        references: [{ path: "./tsconfig.app.json" }],
      }),
    );
    // As the server does when told of the change.
    Project.clearCaches();
    const app = getTSProject(file);
    assert.equal(app.service.getProgram()!.getCompilerOptions().strict, true);
  });

  it("sees a file that was added", () => {
    const dir = createProject({
      "tsconfig.json": {
        files: [],
        references: [{ path: "./tsconfig.app.json" }],
      },
      "tsconfig.app.json": { include: ["src/**/*"], compilerOptions },
      "src/greeting.marko": greeting,
    });
    const file = path.join(dir, "src/greeting.marko");
    const added = path.join(dir, "src/added.marko");
    assert.notEqual(getTSProject(added), getTSProject(file));

    fs.writeFileSync(added, greeting);
    // As the server does when told of the new file.
    Project.clearCaches();
    assert.equal(getTSProject(added), getTSProject(file));
  });
});

/** The codes of a template's diagnostics. */
async function check(dir: string, file: string) {
  const filename = path.join(dir, file);
  const uri = URI.file(filename).toString();
  const text = fs.readFileSync(filename, "utf-8");
  const textDocument = { uri, languageId: "marko", version: 1, text };
  documents.doOpen({ textDocument });
  try {
    const diagnostics = await ScriptPlugin.doValidate!(documents.get(uri)!);
    return diagnostics?.map(({ code }) => code);
  } finally {
    documents.doClose({ textDocument });
  }
}

function createProject(files: Record<string, unknown>) {
  const dir = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), "marko-project-references-")),
  );
  after(() => fs.rmSync(dir, { recursive: true, force: true }));
  // The compiler and its types are resolved from the project.
  fs.mkdirSync(path.join(dir, "node_modules"));
  fs.symlinkSync(
    path.dirname(require.resolve("marko/package.json")),
    path.join(dir, "node_modules/marko"),
    "junction",
  );
  for (const [file, content] of Object.entries(files)) {
    if (content === undefined) continue;
    const filename = path.join(dir, file);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(
      filename,
      typeof content === "string" ? content : JSON.stringify(content),
    );
  }
  return dir;
}
