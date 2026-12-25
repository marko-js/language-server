import fs from "fs";
import path from "path";

import * as Project from "../util/project";
import type { TransformOptions } from "./transform";

const nodeModulesReg = /[/\\]node_modules[/\\]/;
/**
 * What names a module in a script: only a literal does. It takes in the keyword
 * alone, so that text which looks like an import can not hide the next one.
 */
const specifierReg =
  /\b(?:from|import|module|require)(?=(?:[\s(]|\/\*(?:[^*]|\*(?!\/))*\*\/|\/\/[^\r\n]*[\r\n])*((["'`])(?:\\(?:\r\n|[^])|(?!\2)[^\\\r\n])*\2))/g;
/** What could be a tag's name, which can have a `:` but not end with one. */
const nameReg = /[^\s<>()[\]{}|/=,;.#"'`:]+(?::[^\s<>()[\]{}|/=,;.#"'`:]+)*/g;
const referenceReg = /\/\/\/\s*<.*/g;
/** The files beside a template its script can import unnamed. */
const besideReg = /component.*\.[cm]?[jt]sx?$|\.d\.marko\.ts$/;

/**
 * A script that imports at least what a template's own does, found without
 * parsing it, for listing the files a project reads. What the templates of a
 * directory share is imported by the first, and then kept in `listed`.
 */
export function listImports(
  fileName: string,
  content: string,
  { getProject }: Pick<TransformOptions, "getProject">,
  listed: Set<string>,
) {
  const dir = path.dirname(fileName);
  const specifiers = new Set<string>();
  const lookup = (getProject ?? Project.getCompilerProject)(dir).lookup(dir);
  if (!listed.has(dir)) {
    const files: string[] = [];
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir, name);
      if (besideReg.test(name)) files.push(file);
      // Read in place of its template.
      else if (name.endsWith(".d.marko"))
        content += `\n${fs.readFileSync(file, "utf-8")}`;
    }

    for (const { types, template, renderer } of lookup.tags) {
      const file = types || template || renderer;
      if (file && path.isAbsolute(file)) files.push(file);
    }

    listed.add(dir);
    for (const file of files) {
      if (listed.has(file) || nodeModulesReg.test(file)) continue;
      listed.add(file);
      specifiers.add(
        JSON.stringify(
          file.replace(/\\/g, "/").replace(/\.([cm]?)tsx?$/, ".$1js"),
        ),
      );
    }
  }

  // A package can have too many tags to read those a template does not name. Its
  // script names the package, which the project's `paths` may have elsewhere.
  for (const name of new Set(content.match(nameReg))) {
    const specifier =
      lookup.get(name)?.packageName && lookup.importFor(fileName, name, "type");
    if (specifier) specifiers.add(JSON.stringify(specifier));
  }

  for (const [, specifier] of content.matchAll(specifierReg)) {
    specifiers.add(specifier);
  }

  let text = (content.match(referenceReg) || []).join("\n");
  for (const specifier of specifiers) {
    // As a statement and as a call, which can resolve differently.
    if (specifier[0] !== "`") text += `\nimport ${specifier};`;
    text += `\nimport(${specifier});`;
  }

  return text;
}
