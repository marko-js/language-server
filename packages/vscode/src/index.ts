import type {
  ContentMapperContribution,
  ExtensionAPI as TypeScriptAPI,
} from "typescript-7/vscode";
import {
  commands,
  env,
  type Extension,
  type ExtensionContext,
  extensions,
  Position,
  Range,
  TextEdit,
  Uri,
  ViewColumn,
  window,
  workspace,
  WorkspaceEdit,
} from "vscode";
import {
  type CompletionItem,
  LanguageClient,
  type LanguageClientOptions,
  type ServerOptions,
  type TextDocumentPositionParams,
  TransportKind,
} from "vscode-languageclient/node";

import { NodeType, parse } from "../../language-tools/src/parser";

let client: LanguageClient;

// TypeScript 7's extension, which serves TypeScript features for `.marko`
// files through the `@marko/language-tools` content mapper.
const TYPESCRIPT_EXTENSION_ID = "TypeScriptTeam.native-preview";
const TYPESCRIPT_DOCS =
  "https://github.com/marko-js/language-server/tree/main/packages/vscode#typescript";
// Names the content mapper declares for the template's own use.
const internalNameReg = /^__marko_internal_/;

export async function activate(ctx: ExtensionContext) {
  const module = ctx.asAbsolutePath("dist/server");
  const transport = TransportKind.ipc;
  const serverOptions: ServerOptions = {
    run: { module, transport },
    debug: {
      module,
      transport,
      options: {
        execArgv: ["--inspect-brk=6009", "--enable-source-maps"],
        env: { DEBUG: true },
      },
    },
  };

  // Options to control the language client
  const clientOptions: LanguageClientOptions = {
    // Register the server for marko text documents
    documentSelector: [
      { scheme: "file", language: "marko" },
      { scheme: "untitled", language: "marko" },
    ],
    // The server registers its own file watchers.
    synchronize: { configurationSection: "marko" },
  };

  // Create the language client and start the client.
  client = new LanguageClient("marko", "Marko", serverOptions, clientOptions);

  client.onNotification("showError", (msg: string) => {
    void window.showErrorMessage(msg);
  });
  client.onNotification("showWarning", (msg: string) => {
    void window.showWarningMessage(msg);
  });
  client.onNotification("showInformation", (msg: string) => {
    void window.showInformationMessage(msg);
  });
  client.onNotification("executeCommand", (cmd: string) => {
    void commands.executeCommand(cmd);
  });

  ctx.subscriptions.push(
    commands.registerCommand("marko.showScriptOutput", () =>
      showOutput(
        "$/showScriptOutput",
        (uri) => uri,
        "Unable to extract script for Marko document.",
      ),
    ),
  );

  ctx.subscriptions.push(
    commands.registerCommand("marko.showHtmlOutput", () =>
      showOutput(
        "$/showHtmlOutput",
        (uri) => uri,
        "Unable to extract static HTML for Marko document.",
      ),
    ),
  );

  ctx.subscriptions.push(
    commands.registerCommand("marko.showCompiledDomOutput", () =>
      showOutput(
        "$/showCompiledOutput",
        (uri) => ({ uri, output: "dom" }),
        "Unable to compile DOM output for Marko document.",
      ),
    ),
  );

  ctx.subscriptions.push(
    commands.registerCommand("marko.showCompiledHtmlOutput", () =>
      showOutput(
        "$/showCompiledOutput",
        (uri) => ({ uri, output: "html" }),
        "Unable to compile HTML output for Marko document.",
      ),
    ),
  );

  ctx.subscriptions.push(
    commands.registerCommand("marko.formatToConciseMode", async () => {
      formatForced("concise");
    }),
  );

  ctx.subscriptions.push(
    commands.registerCommand("marko.formatToHtmlMode", async () => {
      formatForced("html");
    }),
  );

  ctx.subscriptions.push(
    commands.registerCommand("marko.restartServer", async () => {
      const restartMarko = (async () => {
        if (client.isRunning()) {
          await client.stop();
        }
        await client.start();
      })();

      await Promise.all([restartMarko, restartTypeScript()]);
    }),
  );

  await Promise.all([
    // Start the client. This will also launch the server
    client.start(),
    setupTypeScript(ctx),
  ]);
}

/** Registers with TypeScript 7, or offers to install it and then does. */
async function setupTypeScript(ctx: ExtensionContext) {
  if (extensions.getExtension(TYPESCRIPT_EXTENSION_ID)) {
    return registerContentMapper(ctx);
  }

  const onInstalled = extensions.onDidChange(() => {
    if (extensions.getExtension(TYPESCRIPT_EXTENSION_ID)) {
      onInstalled.dispose();
      void registerContentMapper(ctx);
    }
  });
  ctx.subscriptions.push(onInstalled);

  const dismissedKey = "typescriptPromptDismissed";
  if (!ctx.globalState.get(dismissedKey)) void prompt();

  async function prompt() {
    const install = "Install";
    const learnMore = "Learn More";
    const dismiss = "Don't Show Again";
    const choice = await window.showInformationMessage(
      "TypeScript features in Marko templates now need the TypeScript 7 extension.",
      install,
      learnMore,
      dismiss,
    );
    if (choice === install) {
      await commands.executeCommand(
        "workbench.extensions.installExtension",
        TYPESCRIPT_EXTENSION_ID,
      );
    } else if (choice === learnMore) {
      await env.openExternal(Uri.parse(TYPESCRIPT_DOCS));
    } else if (choice === dismiss) {
      await ctx.globalState.update(dismissedKey, true);
    }
  }
}

/** Whether TypeScript 7 is set to read `.marko` files in this window. */
function typescriptServesTemplates() {
  const config = workspace.getConfiguration();
  return (
    !!extensions.getExtension(TYPESCRIPT_EXTENSION_ID) &&
    workspace.isTrusted &&
    // The second is the deprecated name TypeScript 7's extension still reads.
    (config.get("js/ts.experimental.useTsgo") === true ||
      config.get("typescript.experimental.useTsgo") === true) &&
    config.get("js/ts.contentMappers.enabled") !== false
  );
}

async function restartTypeScript() {
  if (typescriptServesTemplates()) {
    await commands.executeCommand("typescript.native-preview.restart");
  }
}

/**
 * Calls back once a package manager has installed a `node_modules` folder,
 * which is when it writes one of these (Bun writes none).
 */
export function onDidInstall(callback: () => void) {
  const watcher = workspace.createFileSystemWatcher(
    "**/node_modules/{.package-lock.json,.modules.yaml,.yarn-integrity,.yarn-state.yml}",
    false,
    true,
    true,
  );
  watcher.onDidCreate(callback);
  return watcher;
}

/**
 * Tell TypeScript 7 about `.marko` files: it then finds a project's own
 * content mapper, and gives a template outside one the bundled mapper.
 */
export async function registerContentMapper(
  ctx: Pick<ExtensionContext, "extension" | "subscriptions">,
  extension = extensions.getExtension<TypeScriptAPI>(TYPESCRIPT_EXTENSION_ID),
) {
  if (!extension) return;

  try {
    const api = await extension.activate();
    // TypeScript takes a template out of its project while the project's mapper
    // is not installed, and does not put it back by itself.
    ctx.subscriptions.push(onDidInstall(() => void restartTypeScript()));
    ctx.subscriptions.push(
      api.registerContentMappers(
        ctx.extension.id,
        getContentMapperContributions(ctx.extension),
      ),
    );
    ctx.subscriptions.push(
      api.registerLspMiddleware(
        "textDocument/completion",
        (result, { params }) => {
          if (!result || !params.textDocument.uri.endsWith(".marko")) {
            return result;
          }

          // The generated helpers are in scope of every expression in a
          // template.
          let items = (Array.isArray(result) ? result : result.items).filter(
            ({ label }) => !internalNameReg.test(label),
          );
          if (
            items.some((item) => getInsertText(item).startsWith('"')) &&
            isAttrName(params)
          ) {
            items = items.map(withoutQuotes);
          }
          return Array.isArray(result) ? items : { ...result, items };
        },
      ),
    );
  } catch (err) {
    console.error("Failed to register Marko with TypeScript 7:", err);
  }
}

/** Whether an attribute of a tag is, or can be, named at a position. */
function isAttrName({ textDocument, position }: TextDocumentPositionParams) {
  const doc = workspace.textDocuments.find(
    ({ uri }) => uri.toString() === textDocument.uri,
  );
  if (!doc) return false;
  const offset = doc.offsetAt(new Position(position.line, position.character));
  switch (parse(doc.getText(), doc.fileName).nodeAt(offset).type) {
    case NodeType.Tag:
    case NodeType.AttrTag:
    case NodeType.AttrNamed:
    case NodeType.AttrName:
      return true;
    default:
      return false;
  }
}

function getInsertText({ insertText, label }: CompletionItem) {
  return insertText ?? label;
}

/** A property as an attribute: TypeScript quotes what is no identifier. */
function withoutQuotes(item: CompletionItem): CompletionItem {
  const insertText = getInsertText(item);
  const name = /^"([^"\\]+)"$/.exec(insertText)?.[1];
  return name
    ? {
        ...item,
        label: item.label.replace(insertText, name),
        filterText: name,
        insertText: name,
      }
    : item;
}

/**
 * The `.marko` files TypeScript 7 reads, with the bundled mapper for those
 * outside a project naming one.
 */
export function getContentMapperContributions(
  extension: Extension<unknown>,
): ContentMapperContribution[] {
  return [
    {
      extensions: [".marko"],
      inferredProjectContribution: {
        manifest: {
          name: "@marko/language-tools",
          version: extension.packageJSON.version,
          exec: [
            "node",
            Uri.joinPath(extension.extensionUri, "dist/content-mapper.js")
              .fsPath,
          ],
          cwd: extension.extensionUri,
        },
      },
    },
  ];
}

export function deactivate(): Thenable<void> | void {
  if (!client) {
    return undefined;
  }

  return client.stop();
}

async function showOutput(
  request: string,
  getParams: (uri: string) => unknown,
  unavailableMessage: string,
) {
  const editor = window.activeTextEditor;
  if (editor?.document.languageId !== "marko") {
    window.showErrorMessage(
      "You must have an open Marko file to view its output.",
    );
    return;
  }

  const result = await client.sendRequest<
    { language: string; content: string } | undefined
  >(request, getParams(editor.document.uri.toString()));

  if (result) {
    await window.showTextDocument(await workspace.openTextDocument(result), {
      preview: true,
      viewColumn: ViewColumn.Beside,
    });
  } else {
    window.showErrorMessage(unavailableMessage);
  }
}

async function formatForced(mode: "concise" | "html") {
  const { activeTextEditor } = window;
  if (!activeTextEditor) {
    window.showErrorMessage("No open Marko file detected for formatting");
    return;
  }
  const edits: TextEdit[] = await client.sendRequest("$/formatWithMode", {
    doc: activeTextEditor.document.uri.toString(),
    options: {
      tabSize: activeTextEditor.options.tabSize,
      insertSpaces: activeTextEditor.options.insertSpaces,
      mode,
    },
  });

  const workspaceEdit = new WorkspaceEdit();

  for (const edit of edits) {
    workspaceEdit.replace(
      activeTextEditor.document.uri,
      new Range(
        new Position(edit.range.start.line, edit.range.start.character),
        new Position(edit.range.end.line, edit.range.end.character),
      ),
      edit.newText,
    );
  }

  await workspace.applyEdit(workspaceEdit);
}
