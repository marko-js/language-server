import { type ChildProcess, spawn } from "child_process";
import { createRequire } from "module";
import path from "path";
import {
  type CodeAction,
  type CompletionItem,
  type CompletionList,
  createMessageConnection,
  type Diagnostic,
  DiagnosticTag,
  type FileChangeType,
  type Hover,
  type Location,
  type LocationLink,
  type MessageConnection,
  type Position,
  type Range,
  StreamMessageReader,
  StreamMessageWriter,
  type WorkspaceEdit,
} from "vscode-languageserver/node";
import { URI } from "vscode-uri";

const require = createRequire(__filename);

/**
 * TypeScript 7's own language server (`tsc --lsp`), which reads `.marko` files
 * through the `@marko/language-tools` content mapper. The tests ask it what an
 * editor would show for the script inside a template.
 */
export class TSServer {
  #proc: ChildProcess;
  #conn: MessageConnection;

  private constructor(proc: ChildProcess, conn: MessageConnection) {
    this.#proc = proc;
    this.#conn = conn;
  }

  static async start(rootDir: string) {
    const tsc = path.join(
      path.dirname(require.resolve("typescript-7/package.json")),
      "bin/tsc",
    );
    const proc = spawn(process.execPath, [tsc, "--lsp", "--stdio"], {
      cwd: rootDir,
      stdio: ["pipe", "pipe", "ignore"],
    });
    const conn = createMessageConnection(
      new StreamMessageReader(proc.stdout!),
      new StreamMessageWriter(proc.stdin!),
    );
    // Accept capability registrations and answer configuration requests.
    conn.onRequest(() => null);
    conn.onNotification(() => {});
    conn.listen();

    const rootUri = URI.file(rootDir).toString();
    const dynamicRegistration = true;
    await conn.sendRequest("initialize", {
      processId: process.pid,
      rootUri,
      workspaceFolders: [{ uri: rootUri, name: path.basename(rootDir) }],
      capabilities: {
        workspace: {
          configuration: true,
          workspaceFolders: true,
          didChangeWatchedFiles: { dynamicRegistration },
        },
        textDocument: {
          // TypeScript serves content mapped files only to clients that let
          // it register for their extensions.
          synchronization: { dynamicRegistration },
          // As VS Code does, so diagnostics say what to strike through.
          diagnostic: {
            dynamicRegistration,
            relatedInformation: true,
            tagSupport: {
              valueSet: [DiagnosticTag.Unnecessary, DiagnosticTag.Deprecated],
            },
          },
          hover: {
            dynamicRegistration,
            contentFormat: ["markdown", "plaintext"],
          },
          completion: {
            dynamicRegistration,
            completionItem: {
              snippetSupport: true,
              resolveSupport: { properties: ["additionalTextEdits"] },
            },
          },
          codeAction: {
            dynamicRegistration,
            codeActionLiteralSupport: {
              codeActionKind: { valueSet: ["quickfix"] },
            },
            resolveSupport: { properties: ["edit"] },
            dataSupport: true,
          },
          definition: { dynamicRegistration, linkSupport: true },
          references: { dynamicRegistration },
          rename: { dynamicRegistration, prepareSupport: true },
        },
      },
      initializationOptions: { runExternalCode: true },
    });
    conn.sendNotification("initialized", {});
    // What the VS Code TypeScript extension sends once the Marko extension
    // registers its content mapper.
    await conn.sendRequest("custom/setContentMapperContributions", {
      contributions: [
        {
          contributorId: "marko",
          extensions: [".marko", ".module.css", ".module.scss", ".module.less"],
        },
      ],
      openDocuments: [],
    });

    return new TSServer(proc, conn);
  }

  open(fileName: string, text: string) {
    this.#conn.sendNotification("textDocument/didOpen", {
      textDocument: {
        uri: URI.file(fileName).toString(),
        languageId: fileName.endsWith(".marko") ? "marko" : "typescript",
        version: 1,
        text,
      },
    });
  }

  /** What a client watching the files TypeScript asked it to would send. */
  changedFiles(changes: { fileName: string; type: FileChangeType }[]) {
    this.#conn.sendNotification("workspace/didChangeWatchedFiles", {
      changes: changes.map(({ fileName, type }) => ({
        uri: URI.file(fileName).toString(),
        type,
      })),
    });
  }

  close(fileName: string) {
    this.#conn.sendNotification("textDocument/didClose", {
      textDocument: { uri: URI.file(fileName).toString() },
    });
  }

  async diagnostics(fileName: string): Promise<Diagnostic[]> {
    const report = await this.#conn.sendRequest<{ items?: Diagnostic[] }>(
      "textDocument/diagnostic",
      { textDocument: { uri: URI.file(fileName).toString() } },
    );
    return report.items || [];
  }

  hover(fileName: string, position: Position): Promise<Hover | null> {
    return this.#conn.sendRequest("textDocument/hover", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
    });
  }

  async completions(
    fileName: string,
    position: Position,
  ): Promise<CompletionItem[]> {
    const result = await this.#conn.sendRequest<
      CompletionItem[] | CompletionList | null
    >("textDocument/completion", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
      context: { triggerKind: 1 },
    });
    return Array.isArray(result) ? result : result?.items || [];
  }

  resolveCompletion(item: CompletionItem): Promise<CompletionItem> {
    return this.#conn.sendRequest("completionItem/resolve", item);
  }

  /** The quick fixes for a diagnostic, with their edits resolved. */
  async quickFixes(
    fileName: string,
    diagnostic: Diagnostic,
  ): Promise<CodeAction[]> {
    const actions = await this.#conn.sendRequest<CodeAction[] | null>(
      "textDocument/codeAction",
      {
        textDocument: { uri: URI.file(fileName).toString() },
        range: diagnostic.range,
        context: { diagnostics: [diagnostic], only: ["quickfix"] },
      },
    );
    return Promise.all(
      (actions || []).map((action) =>
        action.edit
          ? action
          : this.#conn.sendRequest<CodeAction>("codeAction/resolve", action),
      ),
    );
  }

  definition(
    fileName: string,
    position: Position,
  ): Promise<(Location | LocationLink)[] | Location | null> {
    return this.#conn.sendRequest("textDocument/definition", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
    });
  }

  references(fileName: string, position: Position): Promise<Location[] | null> {
    return this.#conn.sendRequest("textDocument/references", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
      context: { includeDeclaration: true },
    });
  }

  documentHighlights(
    fileName: string,
    position: Position,
  ): Promise<DocumentHighlight[] | null> {
    return this.#conn.sendRequest("textDocument/documentHighlight", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
    });
  }

  prepareRename(
    fileName: string,
    position: Position,
  ): Promise<Range | { range: Range; placeholder: string } | null> {
    return this.#conn.sendRequest("textDocument/prepareRename", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
    });
  }

  rename(
    fileName: string,
    position: Position,
    newName: string,
  ): Promise<WorkspaceEdit | null> {
    return this.#conn.sendRequest("textDocument/rename", {
      textDocument: { uri: URI.file(fileName).toString() },
      position,
      newName,
    });
  }

  async stop() {
    try {
      await this.#conn.sendRequest("shutdown");
      this.#conn.sendNotification("exit");
    } finally {
      this.#conn.dispose();
      this.#proc.kill();
    }
  }
}
