import fs from "fs";
import path from "path";

import { getComponentFilename } from "../extractors/script/util/get-component-filename";
import * as Project from "../util/project";
import { exportDeclaration, findDeclaration } from "./declaration";
import type { TransformOptions } from "./transform";

/**
 * What names a module in a script: only a literal does. It takes in the keyword
 * alone, so that text which looks like an import can not hide the next one.
 */
const specifierReg =
  /\b(?:from|import|module|require)(?=(?:[\s(]|\/\*(?:[^*]|\*(?!\/))*\*\/|\/\/[^\r\n]*[\r\n])*((["'`])(?:\\(?:\r\n|[^])|(?!\2)[^\\\r\n])*\2))/g;
/** What could be a tag's name, which can have a `:` but not end with one. */
const nameReg = /[^\s<>()[\]{}|/=,;.#"'`:]+(?::[^\s<>()[\]{}|/=,;.#"'`:]+)*/g;
const referenceReg = /\/\/\/\s*<.*/g;

/**
 * A script that imports at least what a template's own does, found without
 * parsing it, for listing the files a project reads.
 */
export function listImports(
  fileName: string,
  content: string,
  opts: TransformOptions,
) {
  const declaration = findDeclaration(fileName, opts);
  if (declaration?.endsWith(".ts")) return exportDeclaration(declaration);
  if (declaration) content = fs.readFileSync(declaration, "utf-8");

  const dir = path.dirname(fileName);
  const specifiers = new Set<string>();
  const component = getComponentFilename(fileName);
  if (component) {
    specifiers.add(
      JSON.stringify(
        `./${path.basename(component).replace(/\.([cm]?)tsx?$/, ".$1js")}`,
      ),
    );
  }

  // A tag with only a shorthand (`<.card>`) is a `div`.
  const names = new Set(content.match(nameReg)).add("div");
  for (const [, specifier] of content.matchAll(specifierReg)) {
    specifiers.add(specifier);
    if (specifier[1] === "<") names.add(specifier.slice(2, -2));
  }

  const lookup = Project.getCompilerProject(dir, opts.scopes).lookup(dir);
  for (const name of names) {
    const specifier = lookup.importFor(fileName, name, "type");
    if (specifier) specifiers.add(JSON.stringify(specifier));
  }

  let text = (content.match(referenceReg) || []).join("\n");
  for (const specifier of specifiers) {
    // As a statement and as a call, which can resolve differently.
    if (specifier[0] !== "`") text += `\nimport ${specifier};`;
    text += `\nimport(${specifier});`;
  }

  return text;
}
