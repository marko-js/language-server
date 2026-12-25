import assert from "node:assert/strict";

import fs from "fs";
import path from "path";
import type { TextEdit } from "vscode-languageserver";
import { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import MarkoLanguageService, { documents } from "../service";
import * as workspace from "../utils/workspace";
import { TSServer } from "./util/ts-server";

// `doComplete` reads editor config through the workspace connection; a stub that
// resolves every section to `{}` keeps the default preferences (auto-imports on).
workspace.setup({
  onDidChangeConfiguration() {},
  workspace: { getConfiguration: async () => ({}) },
} as never);

// A fresh virtual directory per call avoids stale parse/project caches; it sits
// under `fixtures` so taglib/tsconfig resolution works, but nothing is written
// to disk.
let runId = 0;
function openAll(components: Record<string, string>) {
  const dir = path.join(
    __dirname,
    "fixtures",
    "script",
    `__component-${runId++}`,
  );
  const uris: Record<string, string> = {};
  const opened: string[] = [];
  for (const [rel, text] of Object.entries(components)) {
    const uri = URI.file(path.join(dir, rel)).toString();
    documents.doOpen({
      textDocument: { uri, languageId: "marko", version: 1, text },
    });
    uris[rel] = uri;
    opened.push(uri);
  }
  return {
    uris,
    dispose: () =>
      opened.forEach((uri) => documents.doClose({ textDocument: { uri } })),
  };
}

// Returns the default-export-related lines of a component's extracted module.
async function defaultExport(filename: string, text = "<div/>\n") {
  const { uris, dispose } = openAll({ [filename]: text });
  try {
    const out = (await MarkoLanguageService.commands["$/showScriptOutput"](
      uris[filename],
    )) as { content: string } | undefined;
    return (out?.content ?? "")
      .split("\n")
      .filter((line) =>
        /export default|: Marko\.Template<|= Marko\._\.template/.test(line),
      )
      .join("\n");
  } finally {
    dispose();
  }
}

describe("marko component default export naming", () => {
  it("names the export for a discoverable component file", async () => {
    const out = await defaultExport("components/my-component.marko");
    assert.match(out, /const MyComponent: Marko\.Template</);
    assert.match(out, /export default MyComponent;/);
  });

  it("uses the directory name for index / self-named tag files", async () => {
    assert.match(
      await defaultExport("components/data-table/index.marko"),
      /const DataTable: Marko\.Template</,
    );
    assert.match(
      await defaultExport("tags/widget/widget.marko"),
      /const Widget: Marko\.Template</,
    );
  });

  it("leaves non-discoverable files as an anonymous export", async () => {
    // Not under a `components`/`tags` directory.
    assert.match(
      await defaultExport("src/Modal.marko"),
      /export default Marko\._\.template\(/,
    );
    // A nested file that isn't the index or the self-named tag file.
    const nested = await defaultExport("components/foo/bar.marko");
    assert.match(nested, /export default Marko\._\.template\(/);
    assert.doesNotMatch(nested, /const \w+: Marko\.Template</);
  });

  it("falls back to an anonymous export when the name appears in the source", async () => {
    const out = await defaultExport(
      "components/widget.marko",
      "static const Widget = 1\n<div/>\n",
    );
    assert.match(out, /export default Marko\._\.template\(/);
    assert.doesNotMatch(out, /const Widget: Marko\.Template</);
  });

  it("skips naming when the tag name is not a valid identifier", async () => {
    assert.match(
      await defaultExport("components/3d-view.marko"),
      /export default Marko\._\.template\(/,
    );
  });

  it("strips bracket variant suffixes from the identifier", async () => {
    // Some frameworks place variant files under `tags/` or `components/` with a
    // bracketed suffix, e.g. `my-button[variant].marko`. The bracket must not
    // survive into the generated identifier: before the fix, `REG_WORD_START`
    // left a trailing `]`, producing `const MyButtonVariant] = …`, which
    // TypeScript cannot parse (TS1005/TS1134/TS1389).
    const out = await defaultExport("tags/my-button[variant].marko");
    assert.doesNotMatch(out, /\]/, "identifier must not contain `]`");
    assert.match(out, /const MyButtonVariant: Marko\.Template</);
    assert.match(out, /export default MyButtonVariant;/);
  });
});

describe("auto import of a component", () => {
  const imported = 'import MyComponent from "./components/my-component.marko";';
  // Each template, and what adding the import makes it, as TypeScript's quick
  // fix and its completion's additional edit both should.
  const cases: Record<string, [text: string, expected: string]> = {
    "tag first": [
      "<div>${MyComponent}</div>\n",
      `${imported}\n\n<div>\${MyComponent}</div>\n`,
    ],
    "placeholder first": [
      "${MyComponent}\n",
      `${imported}\n\n\${MyComponent}\n`,
    ],
    "comment first": [
      "<!-- hi -->\n<div>${MyComponent}</div>\n",
      `<!-- hi -->\n${imported}\n\n<div>\${MyComponent}</div>\n`,
    ],
    "scriptlet first": [
      "$ const a = MyComponent;\n<div>${a}</div>\n",
      `${imported}\n\n$ const a = MyComponent;\n<div>\${a}</div>\n`,
    ],
    "static first": [
      "static const a = MyComponent;\n",
      `${imported}\n\nstatic const a = MyComponent;\n`,
    ],
    "class first": [
      "class {\n  onCreate() {\n    MyComponent;\n  }\n}\n<div/>\n",
      `${imported}\n\nclass {\n  onCreate() {\n    MyComponent;\n  }\n}\n<div/>\n`,
    ],
    "blank line first": [
      "\n<div>${MyComponent}</div>\n",
      `${imported}\n\n<div>\${MyComponent}</div>\n`,
    ],
    "import sorted before": [
      'import { z } from "./zzz";\n<div>${MyComponent}${z}</div>\n',
      `${imported}\nimport { z } from "./zzz";\n<div>\${MyComponent}\${z}</div>\n`,
    ],
    "import sorted after, then static": [
      'import { a } from "./aaa";\nstatic const b = a;\n<div>${MyComponent}${b}</div>\n',
      `import { a } from "./aaa";\n${imported}\nstatic const b = a;\n<div>\${MyComponent}\${b}</div>\n`,
    ],
  };

  // TypeScript's language server only sees files on disk (or open in it).
  let dir: string;
  let tsServer: TSServer;
  before(async () => {
    dir = fs.mkdtempSync(
      path.join(__dirname, "fixtures", "script", "__auto-import-"),
    );
    fs.mkdirSync(path.join(dir, "components"));
    fs.writeFileSync(
      path.join(dir, "components/my-component.marko"),
      "<div/>\n",
    );
    fs.writeFileSync(path.join(dir, "aaa.ts"), "export const a = 1;\n");
    fs.writeFileSync(path.join(dir, "zzz.ts"), "export const z = 1;\n");
    let i = 0;
    for (const [text] of Object.values(cases)) {
      fs.writeFileSync(path.join(dir, `${i}.marko`), text);
      fs.writeFileSync(
        path.join(dir, `${i++}-crlf.marko`),
        text.replace(/\n/g, "\r\n"),
      );
    }
    // Started after the files exist: the server is not told of new files.
    tsServer = await TSServer.start(path.join(__dirname, "../../../.."));
  });
  after(async () => {
    await tsServer?.stop();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  Object.entries(cases).forEach(([name, [text, expected]], i) => {
    it(`adds an import on a line of its own: ${name}`, async () => {
      for (const crlf of [false, true]) {
        const file = path.join(dir, `${i}${crlf ? "-crlf" : ""}.marko`);
        const source = crlf ? text.replace(/\n/g, "\r\n") : text;
        const doc = TextDocument.create(file, "marko", 1, source);
        const apply = (edits: TextEdit[] | undefined) => {
          const result = TextDocument.applyEdits(doc, edits ?? []);
          // TypeScript writes the import with its own line breaks.
          assert.doesNotMatch(result, /\r(?!\n)/, "split a line break");
          return crlf ? result.replace(/\r\n/g, "\n") : result;
        };
        tsServer.open(file, source);

        const diagnostic = (await tsServer.diagnostics(file)).find((d) =>
          String(d.message).includes("'MyComponent'"),
        );
        assert.ok(diagnostic, `expected MyComponent to be missing (${file})`);
        const fix = (await tsServer.quickFixes(file, diagnostic)).find((a) =>
          a.title.includes("my-component.marko"),
        );
        assert.ok(fix, `expected an import quick fix (${file})`);
        assert.equal(
          apply(fix.edit?.changes?.[URI.file(file).toString()]),
          expected,
          `quick fix (${file})`,
        );

        const items = await tsServer.completions(
          file,
          doc.positionAt(source.indexOf("MyComponent") + "MyComponent".length),
        );
        const item = items.find(
          (i) =>
            i.label === "MyComponent" &&
            /my-component\.marko/.test(JSON.stringify(i)),
        );
        assert.ok(item, `expected a MyComponent auto import (${file})`);
        const resolved = await tsServer.resolveCompletion(item);
        assert.equal(
          apply(resolved.additionalTextEdits),
          expected,
          `completion (${file})`,
        );
      }
    });
  });
});
