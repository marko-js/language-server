import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import timers from "timers/promises";
import vscode from "vscode";
import {
  createMessageConnection,
  type MessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "vscode-languageclient/node";

import { getContentMapperContributions } from "../index";

// Inside the repo, so the test project resolves this repo's `marko` rather
// than whatever a `node_modules` above the system temp dir provides, with its
// own empty prettier config so the repo's does not apply either.
const tempRoot = path.resolve(__dirname, "../../.vscode-test/projects");
fs.mkdirSync(tempRoot, { recursive: true });
fs.writeFileSync(path.join(tempRoot, ".prettierrc.json"), "{}\n");
export const tempDir = fs.mkdtempSync(path.join(tempRoot, "marko-vscode-test"));
const activeFile = path.join(tempDir, "test.marko");
const tempFiles: Set<string> = new Set();
const noop = () => {};

export function getTestDoc() {
  return getTestEditor().document;
}

export function getTestEditor() {
  return vscode.window.activeTextEditor!;
}

export async function updateTestDoc(src: string) {
  const editor = getTestEditor();
  const doc = getTestDoc();
  // Replace live editor text with requested src.
  await editor.edit((builder) => {
    builder.replace(
      new vscode.Range(
        new vscode.Position(0, 0),
        doc.positionAt(doc.getText().length),
      ),
      src,
    );
  });

  const cursorIndex = doc.getText().indexOf("█");
  if (cursorIndex !== -1) {
    const cursorPos = doc.positionAt(cursorIndex);
    editor.selection = new vscode.Selection(cursorPos, cursorPos);

    // Strip out the cursor character.
    await editor.edit((builder) => {
      builder.replace(
        new vscode.Range(
          cursorPos,
          new vscode.Position(cursorPos.line, cursorPos.character + 1),
        ),
        "",
      );
    });
  }
}

export async function writeTestFiles(files: Record<string, string>) {
  await Promise.all(
    Object.keys(files).map(async (entry) => {
      const fileName = path.join(tempDir, entry);
      tempFiles.add(fileName);
      await fs.promises.mkdir(path.dirname(fileName), { recursive: true });
      await fs.promises.writeFile(fileName, files[entry]);
      await vscode.commands.executeCommand(
        "vscode.openWith",
        vscode.Uri.file(fileName),
        "marko",
      );
    }),
  );
}

export function relativeToTempDir(fileName: string) {
  return path.relative(tempDir, fileName);
}

/**
 * TypeScript 7's language server (`tsc --lsp`) for the templates in `dir`,
 * told of this extension's content mappers as TypeScript's extension (not
 * installed here) tells it.
 */
export async function startTypeScript(dir: string): Promise<MessageConnection> {
  const tsc = path.join(
    path.dirname(require.resolve("typescript-7/package.json")),
    "bin/tsc",
  );
  const proc = spawn("node", [tsc, "--lsp", "--stdio"], {
    cwd: dir,
    stdio: ["pipe", "pipe", "ignore"],
  });
  const conn = createMessageConnection(
    new StreamMessageReader(proc.stdout),
    new StreamMessageWriter(proc.stdin),
  );
  conn.onRequest(() => null);
  conn.onDispose(() => proc.kill());
  conn.listen();

  try {
    const rootUri = vscode.Uri.file(dir).toString();
    const dynamicRegistration = true;
    await conn.sendRequest("initialize", {
      processId: process.pid,
      rootUri,
      workspaceFolders: [{ uri: rootUri, name: path.basename(dir) }],
      capabilities: {
        textDocument: {
          synchronization: { dynamicRegistration },
          diagnostic: { dynamicRegistration },
          completion: {
            dynamicRegistration,
            completionItem: { snippetSupport: true },
          },
        },
      },
      initializationOptions: { runExternalCode: true },
    });
    conn.sendNotification("initialized", {});

    const extension = vscode.extensions.getExtension("Marko-JS.marko-vscode")!;
    await conn.sendRequest("custom/setContentMapperContributions", {
      contributions: getContentMapperContributions(extension).map(
        ({ extensions, inferredProjectContribution }) => ({
          contributorId: extension.id,
          extensions,
          inferredProjectContribution: inferredProjectContribution && {
            ...inferredProjectContribution,
            manifest: {
              ...inferredProjectContribution.manifest,
              // A path on the wire.
              cwd: inferredProjectContribution.manifest.cwd?.fsPath,
            },
          },
        }),
      ),
      openDocuments: [],
    });
  } catch (err) {
    conn.dispose();
    throw err;
  }

  return conn;
}

before(async () => {
  await vscode.extensions.getExtension("Marko-JS.marko-vscode")!.activate();
  await fs.promises.writeFile(activeFile, "");
  await vscode.commands.executeCommand(
    "vscode.openWith",
    vscode.Uri.file(activeFile),
    "marko",
  );

  await timers.setTimeout(500);
});

afterEach(async () => {
  await Promise.all(
    Array.from(tempFiles).map((file) => fs.promises.unlink(file).catch(noop)),
  );
  tempFiles.clear();
});

after(async () => {
  await Promise.all([
    vscode.commands.executeCommand("workbench.action.closeAllEditors"),
    fs.promises.rm(tempDir, { recursive: true }).catch(noop),
  ]);
});
