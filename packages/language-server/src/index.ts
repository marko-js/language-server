import "./utils/project-defaults";

import { Project } from "@marko/language-tools";
import path from "path";
import { inspect, isDeepStrictEqual } from "util";
import {
  createConnection,
  type DefinitionLink,
  Diagnostic,
  DidChangeWatchedFilesNotification,
  type Disposable,
  ProposedFeatures,
} from "vscode-languageserver/node";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import { getCapabilities } from "./capabilities";
import service from "./service";
import { clearConfigCacheOnChange } from "./service/marko/format";
import { clearMarkoCacheForFile } from "./utils/file";
import { createProjectWatches, reportFileChanges } from "./utils/file-changes";
import setupMessages from "./utils/messages";
import { notifyTemplatesChanged } from "./utils/templates-changed";
import * as documents from "./utils/text-documents";
import * as workspace from "./utils/workspace";

if (
  typeof require !== "undefined" &&
  require.extensions &&
  !(".ts" in require.extensions)
) {
  // Prevent compiler hooks written in typescript to explode the language server.
  require.extensions[".ts"] = undefined;
}
const connection = createConnection(ProposedFeatures.all);
const prevDiags = new WeakMap<TextDocument, Diagnostic[]>();
let diagnosticTimeout: ReturnType<typeof setTimeout> | undefined;
let canRegisterFileWatchers = false;
let relativePatterns = false;
const projectWatches = createProjectWatches();
let registration: Promise<Disposable> | undefined;
let watched = new Set<string>();

// Files whose changes on disk affect Marko intellisense. Registered here,
// as some clients (eg Zed) only watch what the server asks for.
const WATCHED_FILES_GLOBS = [
  "**/{*.ts,*.mts,*.cts,*.js,*.mjs,*.cjs,*.marko,marko.json,marko-tag.json,*.marko-tag.json,tsconfig.json,tsconfig.*.json,jsconfig.json,package.json,package-lock.json,npm-shrinkwrap.json,pnpm-lock.yaml,yarn.lock,bun.lock,bun.lockb,.prettierrc,.prettierrc.*,prettier.config.*,.editorconfig,package.yaml}",
  // Directories have no extension to match: a tags directory, and the two
  // levels beneath it that Marko discovers tags in (a tag's own directory, or
  // a directory grouping tags), are reported alone when moved or deleted.
  "**/{tags,components}",
  "**/{tags,components}/*",
  "**/{tags,components}/*/*",
];

console.log = (...args: unknown[]) => {
  connection.console.log(args.map((v) => inspect(v)).join(" "));
};
console.error = (...args: unknown[]) => {
  connection.console.error(args.map((v) => inspect(v)).join(" "));
};
process.on("uncaughtException", console.error);
process.on("unhandledRejection", console.error);

connection.onInitialize(async (params) => {
  canRegisterFileWatchers = Boolean(
    params.capabilities.workspace?.didChangeWatchedFiles?.dynamicRegistration,
  );
  relativePatterns =
    !!params.capabilities.workspace?.didChangeWatchedFiles
      ?.relativePatternSupport;
  setupMessages(connection);
  await service.initialize(params);

  return { capabilities: getCapabilities(params) };
});

connection.onInitialized(() => {
  if (canRegisterFileWatchers) {
    void connection.client.register(DidChangeWatchedFilesNotification.type, {
      watchers: WATCHED_FILES_GLOBS.map((globPattern) => ({ globPattern })),
    });
  }
});

workspace.setup(connection);
workspace.onConfigChange(validateDocs);

connection.onDidOpenTextDocument(async (params) => {
  documents.doOpen(params);
  updateProjectWatches();

  const doc = documents.get(params.textDocument.uri);
  if (doc) {
    const diagnostics = (await service.doValidate(doc)) || [];
    prevDiags.set(doc, diagnostics);
    connection.sendDiagnostics({
      uri: doc.uri,
      diagnostics,
    });
  }
});
connection.onDidChangeTextDocument(documents.doChange);
connection.onDidCloseTextDocument((params) => {
  documents.doClose(params);
  updateProjectWatches();
});
connection.onDidChangeWatchedFiles((params) => {
  reportFileChanges(params.changes, projectWatches.installs);
  updateProjectWatches();
  clearConfigCacheOnChange(params.changes);
  documents.doChangeWatchedFiles(params);
  notifyTemplatesChanged(params);
});

documents.onFileChange((changeDoc) => {
  if (changeDoc) clearMarkoCacheForFile(changeDoc);
  queueDiagnostic();
});

connection.onCompletion(async (params, cancel) => {
  return (
    (await service.doComplete(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onCompletionResolve(async (item, cancel) => {
  return (await service.doCompletionResolve(item, cancel)) || item;
});

connection.onDefinition(async (params, cancel) => {
  return (
    ((await service.findDefinition(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) as DefinitionLink[]) || null
  );
});

connection.onReferences(async (params, cancel) => {
  return (
    (await service.findReferences(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onDocumentLinks(async (params, cancel) => {
  return (
    (await service.findDocumentLinks(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onDocumentSymbol(async (params, cancel) => {
  return (
    (await service.findDocumentSymbols(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onDocumentHighlight(async (params, cancel) => {
  return (
    (await service.findDocumentHighlights(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onDocumentColor(async (params, cancel) => {
  return (
    (await service.findDocumentColors(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || []
  );
});

connection.onColorPresentation(async (params, cancel) => {
  return (
    (await service.getColorPresentations(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || []
  );
});

connection.onHover(async (params, cancel) => {
  return (
    (await service.doHover(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onPrepareRename(async (params, cancel) => {
  return (
    (await service.prepareRename(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onRenameRequest(async (params, cancel) => {
  return (
    (await service.doRename(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onCodeAction(async (params, cancel) => {
  return (
    (await service.doCodeActions(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

connection.onCodeActionResolve(async (action, cancel) => {
  return (await service.doCodeActionResolve(action, cancel)) || action;
});

connection.onDocumentFormatting(async (params, cancel) => {
  return (
    (await service.format(
      documents.get(params.textDocument.uri)!,
      params,
      cancel,
    )) || null
  );
});

for (const command in service.commands) {
  connection.onRequest(command, service.commands[command]);
}

function updateProjectWatches() {
  if (!canRegisterFileWatchers) return;
  const files = projectWatches.update(documents.getAllOpen());
  if (!files || isDeepStrictEqual(files, watched)) return;
  watched = files;
  const prior = registration;
  registration = files.size
    ? connection.client.register(DidChangeWatchedFilesNotification.type, {
        watchers: Array.from(files, (file) => ({
          globPattern: relativePatterns
            ? {
                baseUri: URI.file(path.dirname(file)).toString(),
                pattern: literalGlob(path.basename(file)),
              }
            : literalGlob(file.split(path.sep).join("/")),
        })),
      })
    : undefined;
  if (prior)
    void Promise.all([prior, registration]).then(([old]) => old.dispose());
}

function literalGlob(file: string) {
  return file.replace(/[?*{}[\]]/g, "[$&]");
}

function validateDocs() {
  queueDiagnostic();
  Project.clearCaches();
  updateProjectWatches();
}

function queueDiagnostic() {
  clearTimeout(diagnosticTimeout);
  const id = (diagnosticTimeout = setTimeout(async () => {
    const results = await Promise.all(
      Array.from(documents.getAllOpen()).map(async (doc) => {
        if (!documents.isOpen(doc)) {
          prevDiags.delete(doc);
          return;
        }
        const prevDiag = prevDiags.get(doc) || [];
        const nextDiag = (await service.doValidate(doc)) || [];
        if (isDeepStrictEqual(prevDiag, nextDiag)) return;
        return [doc, nextDiag] as const;
      }),
    );

    // Check that it wasn't canceled.
    if (id === diagnosticTimeout) {
      for (const result of results) {
        if (result) {
          const [doc, diag] = result;
          prevDiags.set(doc, diag);
          connection.sendDiagnostics({
            uri: doc.uri,
            diagnostics: diag,
          });
        }
      }
    }
  }, 400));
}

connection.listen();
