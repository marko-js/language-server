import path from "path";

import { getTemplateDeclaration } from "../util/get-template-declaration";
import { isWithin } from "../util/is-within";
import * as Project from "../util/project";
import type { TransformOptions } from "./transform";

const nodeModulesReg = /[/\\]node_modules[/\\]/;

/** The declaration read in place of a template, if it has one. */
export function findDeclaration(fileName: string, opts: TransformOptions) {
  return getTemplateDeclaration(fileName, !isPackageTemplate(fileName, opts));
}

/**
 * A script for a template that the `x.d.marko.ts` beside it stands in for, as a
 * `.d.ts` does for a `.js` file. TypeScript imports a `.ts` file by `.js`.
 */
export function exportDeclaration(declaration: string) {
  const specifier = JSON.stringify(`./${path.basename(declaration, ".ts")}.js`);
  return `export * from ${specifier};\nexport { default } from ${specifier};\n`;
}

/**
 * Whether a template is a package's rather than the project's own: installed,
 * in the project's output, or outside what its config includes.
 */
export function isPackageTemplate(
  fileName: string,
  { configFileName, outputDirs }: TransformOptions,
) {
  return (
    nodeModulesReg.test(fileName) ||
    !!outputDirs?.some((dir) => isWithin(dir, fileName)) ||
    (!!configFileName && !Project.getProjectFiles(configFileName).has(fileName))
  );
}
