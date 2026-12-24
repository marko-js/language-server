import { Project } from "@marko/language-tools";
import path from "path";
import * as prettier from "prettier";
import { stripVTControlCharacters } from "util";
import type { TextDocument } from "vscode-languageserver-textdocument";

import { getCompileFilename } from "./validate";

export type CompiledOutputTarget = "dom" | "html";

export interface CompiledOutput {
  language: string;
  content: string;
}

/**
 * Compiles a Marko document to its final JavaScript output for the requested
 * target (`dom` for client side or `html` for server side rendering).
 *
 * Compilation always emits ES modules with the compiler resolved for the
 * document's project, so the output reflects whichever Marko runtime (eg
 * Marko 5 vs Marko 6) the project depends on.
 */
export async function compileDocument(
  doc: TextDocument,
  output: CompiledOutputTarget,
): Promise<CompiledOutput> {
  const filename = getCompileFilename(doc);

  try {
    const { code } = await Project.getCoreCompiler(
      path.dirname(filename),
    ).compile(filename, { source: doc.getText(), output });

    return {
      language: "javascript",
      content: await prettier
        .format(code, { parser: "babel" })
        .catch(() => code),
    };
  } catch (err) {
    // Surface the compile error in the output document so the failure is
    // actionable rather than silently swallowed. A template error's message
    // names where it is, and its frame shows it, colored for a terminal.
    const { frame } = err as { frame?: string };
    return {
      language: "plaintext",
      content:
        err instanceof Error
          ? frame
            ? `${err.message}\n${stripVTControlCharacters(frame)}`
            : (err.stack ?? err.message)
          : String(err),
    };
  }
}
