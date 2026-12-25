import {
  type InitializeParams,
  type ServerCapabilities,
  TextDocumentSyncKind,
} from "vscode-languageserver";

import { markoCodeActionKinds } from "./service/marko/code-actions";

/**
 * What the server offers. With `leaveToTypeScript`, renames and document
 * highlights (which it answers only in a template's CSS) are left out.
 */
export function getCapabilities({
  initializationOptions: options,
}: InitializeParams): ServerCapabilities {
  const typescriptReadsTemplates =
    options?.typescript === true || options?.typescript === "configured";
  const leave = new Set<unknown>(
    typescriptReadsTemplates && Array.isArray(options.leaveToTypeScript)
      ? options.leaveToTypeScript
      : [],
  );

  return {
    textDocumentSync: TextDocumentSyncKind.Incremental,
    documentFormattingProvider: true,
    definitionProvider: true,
    hoverProvider: true,
    renameProvider: leave.has("rename") ? undefined : { prepareProvider: true },
    codeActionProvider: {
      resolveProvider: true,
      codeActionKinds: markoCodeActionKinds,
    },
    referencesProvider: true,
    documentLinkProvider: { resolveProvider: false },
    colorProvider: true,
    documentHighlightProvider: leave.has("documentHighlight")
      ? undefined
      : true,
    documentSymbolProvider: true,
    completionProvider: {
      resolveProvider: true,
      triggerCharacters: [
        ".",
        ":",
        "<",
        ">",
        "@",
        "/",
        '"',
        "'",
        "`",
        " ",
        "=",
        "*",
        "#",
        "$",
        "+",
        "^",
        "(",
        "[",
        "-",
      ],
    },
  };
}
