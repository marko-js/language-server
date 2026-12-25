import { Project, transform } from "@marko/language-tools";
import path from "path";
import * as prettier from "prettier";
import type { TextDocument } from "vscode-languageserver-textdocument";

import { getCompileFilename } from "./validate";

export interface ScriptOutput {
  language: string;
  content: string;
}

/**
 * The script TypeScript checks in place of a Marko document: the output of the
 * `@marko/language-tools` content mapper with default compiler options,
 * formatted for reading.
 */
export async function getScriptOutput(
  doc: TextDocument,
): Promise<ScriptOutput> {
  const filename = getCompileFilename(doc);
  const { text, extension } = transform(filename, doc.getText(), {
    configFileName: Project.findConfigFile(path.dirname(filename)) || "",
  });
  const isTS = extension === ".ts";

  return {
    language: isTS ? "typescript" : "javascript",
    content: await prettier
      .format(text, { parser: isTS ? "typescript" : "babel" })
      .catch(() => text),
  };
}
