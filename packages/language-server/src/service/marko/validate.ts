import type { Diagnostic as CompilerDiagnostic } from "@marko/compiler/core";
import { Project } from "@marko/language-tools";
import path from "path";
import {
  Diagnostic,
  DiagnosticSeverity,
  type Range,
} from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import { getFSPath } from "../../utils/file";
import type { Plugin } from "../types";

/**
 * The result of analyzing a document for diagnostics: either the compiler's
 * diagnostics or the error thrown while trying to analyze it.
 */
export type MarkoDiagnosticsResult =
  | { diagnostics: readonly CompilerDiagnostic[]; error?: undefined }
  | { diagnostics?: undefined; error: unknown };

/** A document's file, or one in the working directory for a document not on disk. */
export function getCompileFilename(doc: TextDocument) {
  return getFSPath(doc) || path.join(process.cwd(), "untitled.marko");
}

/**
 * Analyzes the document for diagnostics. The compiler keeps the analysis until
 * the text or a file it read changes, so asking again is cheap. Both
 * `doValidate` and the code action provider call this, and a fix is applied by
 * its diagnostic's index here.
 */
export async function getMarkoDiagnostics(
  doc: TextDocument,
): Promise<MarkoDiagnosticsResult> {
  const filename = getCompileFilename(doc);
  try {
    return await Project.getCoreCompiler(path.dirname(filename)).analyze(
      filename,
      { source: doc.getText() },
    );
  } catch (error) {
    return { error };
  }
}

export const doValidate: Plugin["doValidate"] = async (doc) => {
  const result = await getMarkoDiagnostics(doc);
  const filename = getCompileFilename(doc);
  return result.diagnostics
    ? result.diagnostics.map((diagnostic) => toDiagnostic(diagnostic, filename))
    : [
        {
          range: START,
          source: "marko",
          severity: DiagnosticSeverity.Error,
          message:
            result.error instanceof Error
              ? result.error.message
              : String(result.error),
        },
      ];
};

const START: Range = {
  start: { line: 0, character: 0 },
  end: { line: 0, character: 0 },
};

/** The compiler counts lines from 1, and an editor from 0. */
export function locToRange({
  start,
  end,
}: NonNullable<CompilerDiagnostic["loc"]>): Range {
  return {
    start: { line: start.line - 1, character: start.column },
    end: { line: end.line - 1, character: end.column },
  };
}

function toDiagnostic(
  { type, label, file, loc }: CompilerDiagnostic,
  filename: string,
): Diagnostic {
  const range = loc ? locToRange(loc) : START;
  // A problem in a template this one uses is this one's too, placed there.
  const elsewhere = file !== filename;
  return {
    range: elsewhere ? START : range,
    relatedInformation: elsewhere
      ? [
          {
            location: { uri: URI.file(file).toString(), range },
            message: label,
          },
        ]
      : undefined,
    source: "marko",
    severity:
      type === "error"
        ? DiagnosticSeverity.Error
        : type === "suggestion"
          ? DiagnosticSeverity.Hint
          : DiagnosticSeverity.Warning,
    message: elsewhere
      ? `${label} (${path.relative(path.dirname(filename), file)})`
      : label,
  };
}
