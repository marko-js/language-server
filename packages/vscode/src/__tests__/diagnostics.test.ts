import fs from "fs";
import snap from "mocha-snap";
import os from "os";
import path from "path";
import timers from "timers/promises";
import vscode from "vscode";
import type { Diagnostic } from "vscode-languageclient/node";

import {
  getTestDoc,
  startTypeScript,
  tempDir,
  updateTestDoc,
  writeTestFiles,
} from "./setup.test";

describe("diagnostics", () => {
  // Ensure we wait for any pending diagnostics to be sent.
  before(() => timers.setTimeout(1800));
  it("missing tag end", async () => {
    await snap.inline(() => diagnostic("<span>"), `Missing ending "span" tag`);
  });

  it("unknown tag", async () => {
    await snap.inline(
      () => diagnostic("<span class= >"),
      `Missing value for attribute`,
    );
  });

  it("updates an open page when a tag appears and its directory goes away", async () => {
    const tags = path.join(tempDir, "watch", "tags");
    await writeTestFiles({ "watch/index.marko": "" });
    const missing = /Unable to find entry point/;
    const initial = waitForNewDiagnostic(missing);
    await updateTestDoc("<late-tag/value/>\n<div>${value}</div>");
    await initial;

    const found = waitForNewDiagnostic(/does not .*<return>/);
    fs.mkdirSync(tags);
    fs.writeFileSync(path.join(tags, "late-tag.marko"), "<div/>");
    await found;

    const removed = waitForNewDiagnostic(missing);
    fs.renameSync(tags, path.join(tempDir, "moved"));
    await removed;
  });

  it("stylesheet missing property", async () => {
    await snap.inline(
      () =>
        diagnostic(
          `style {
 body { color: }
}`,
        ),
      `property value expected`,
    );
  });

  it("TypeScript, for a template beside a tsconfig without the mapper", async () => {
    const dir = path.join(tempDir, "unmapped");
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.writeFile(path.join(dir, "tsconfig.json"), "{}");
    await snap.inline(
      () =>
        typescriptDiagnostics(
          path.join(dir, "index.marko"),
          "export interface Input { name: string }\n<div>${input.nope}</div>\n",
        ),
      `1:13 Property 'nope' does not exist on type 'Input'.`,
    );
  });

  it("TypeScript, for core tags in a folder without Marko", async () => {
    // Outside the repo, whose `marko` the template would otherwise resolve.
    const dir = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), "marko-vscode-test"),
    );
    try {
      await fs.promises.writeFile(
        path.join(dir, "marko.json"),
        `{ "script-lang": "ts" }`,
      );
      await snap.inline(
        () =>
          typescriptDiagnostics(
            path.join(dir, "index.marko"),
            "<let/count=1/>\n<div>${count.nope}</div>\n",
          ),
        `1:13 Property 'nope' does not exist on type 'number'.`,
      );
    } finally {
      await fs.promises.rm(dir, { recursive: true, force: true });
    }
  });
});

async function diagnostic(src: string) {
  const pendingDiagnostic = waitForNewDiagnostic();
  void updateTestDoc(src);
  return (await pendingDiagnostic).message;
}

function waitForNewDiagnostic(message?: RegExp): Promise<vscode.Diagnostic> {
  const uri = getTestDoc().uri;
  return new Promise((resolve) => {
    const listener = vscode.languages.onDidChangeDiagnostics(() => {
      const result = vscode.languages
        .getDiagnostics(uri)
        .find((diagnostic) => !message || message.test(diagnostic.message));
      if (result) {
        listener.dispose();
        resolve(result);
      }
    });
  });
}

/**
 * The errors TypeScript 7's language server reports for a template once this
 * extension registers its content mappers.
 */
async function typescriptDiagnostics(fileName: string, text: string) {
  await fs.promises.writeFile(fileName, text);
  const conn = await startTypeScript(path.dirname(fileName));
  try {
    const uri = vscode.Uri.file(fileName).toString();
    conn.sendNotification("textDocument/didOpen", {
      textDocument: { uri, languageId: "marko", version: 1, text },
    });
    const { items } = await conn.sendRequest<{ items: Diagnostic[] }>(
      "textDocument/diagnostic",
      { textDocument: { uri } },
    );
    return items
      .filter(({ severity }) => severity === 1)
      .map(
        ({ range: { start }, message }) =>
          `${start.line}:${start.character} ${message}`,
      )
      .join("\n");
  } finally {
    conn.dispose();
  }
}
