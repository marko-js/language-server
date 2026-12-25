import type { Project as CompilerProject } from "@marko/compiler/project";
import fs from "fs";
import path from "path";

import { writeStyleModule } from "../extractors/css-module";
import {
  extractScript,
  type ExtractScriptOptions,
  scriptFeatures,
  ScriptLang,
} from "../extractors/script";
import { parse } from "../parser";
import { findStyleSelectors } from "../util/find-style-selectors";
import { getTemplateDeclaration } from "../util/get-template-declaration";
import { isWithin } from "../util/is-within";
import * as Project from "../util/project";
import { SpanMapWriter } from "../util/span-map-writer";
import {
  DiagnosticDirectivePolicy,
  SpanMapFeature,
  type TransformResult,
  type VirtualExtension,
} from "./protocol";

/**
 * CSS modules, typed when a project lists their extensions for this mapper
 * too (eg `"extensions": [".marko", ".module.css"]`).
 */
export const cssModuleReg = /\.module\.(?:css|less|scss)$/i;
const nodeModulesReg = /[/\\]node_modules[/\\]/;
const fileSystem = { fileExists: fs.existsSync };

export interface TransformOptions {
  /**
   * The project's tsconfig or jsconfig, or empty for one without either (eg an
   * editor's inferred project), where the nearest one decides the language.
   */
  configFileName: string;
  /** The project's `outDir` and `declarationDir`. */
  outputDirs?: string[];
  /** Where the declarations of the files in `rootDir` go, if not beside them. */
  declarations?: { rootDir: string; dir: string };
  /** Whether the project reads JavaScript, as it does unless this is `false`. */
  allowJs?: boolean;
  /** Discovery already performed for this project fingerprint. */
  getProject?: (dir: string) => CompilerProject;
}

/**
 * Turn a Marko template into the TypeScript (or JSDoc typed JavaScript)
 * TypeScript checks in its place, with a span map back to the template.
 */
export function transform(
  fileName: string,
  content: string,
  opts: TransformOptions,
): TransformResult {
  if (cssModuleReg.test(fileName)) {
    return {
      ...transformCSSModule(content),
      extension: getExtension(fileName, ScriptLang.ts, opts),
    };
  }

  const dir = path.dirname(fileName);
  const project = (opts.getProject ?? Project.getCompilerProject)(dir);
  const runtimeTypes = Project.getRuntimeTypes(dir);
  const markoRun = Project.hasMarkoRun(
    opts.configFileName ? path.dirname(opts.configFileName) : dir,
  );
  // The script loads Marko's runtime types and this package's internal
  // helper types; emitted declarations leave the references out.
  const header =
    `/// <reference path=${JSON.stringify(relativePath(dir, Project.internalTypesFile))} />\n` +
    (runtimeTypes.markoTypesPath
      ? `/// <reference path=${JSON.stringify(relativePath(dir, runtimeTypes.markoTypesPath))} />\n`
      : `/// <reference types=${JSON.stringify(runtimeTypes.markoTypesSpecifier)} />\n`) +
    // `@marko/run`'s types declare the `Run.Context` its `$global` is.
    (markoRun ? `/// <reference types="@marko/run" />\n` : "");
  const config = Project.getConfig(project.root);
  const extractOptions: Omit<ExtractScriptOptions, "parsed"> = {
    header,
    markoRun,
    allowJs: opts.allowJs,
    project,
    getTagFileImport: (file) => Project.getTagFileImport(dir, file),
    interop: config.translator.preferAPI !== "tags",
    scriptLang: Project.getScriptLang(
      fileName,
      getDefaultScriptLang(
        opts.configFileName || Project.findConfigFile(dir) || "",
      ),
    ),
  };

  // Of a declaration, that is, for which this stands in.
  const extension = getExtension(fileName, ScriptLang.ts, opts);
  const declaration = getTemplateDeclaration(
    fileName,
    fileSystem,
    (file) => !isPackageTemplate(file, opts),
  );
  if (declaration?.endsWith(".ts")) {
    // A declaration beside a package's template stands in for it, as a
    // `.d.ts` does for a `.js` file. TypeScript imports a `.ts` file by `.js`.
    const specifier = JSON.stringify(
      `./${path.basename(declaration, ".ts")}.js`,
    );
    return {
      text: `${header}export * from ${specifier};\nexport { default } from ${specifier};\n`,
      extension,
      mappings: [],
    };
  }

  if (declaration) {
    // A legacy `x.d.marko` is read in place of the template, not imported: as
    // a file of its own it would be checked and emitted like any template.
    const { text } = extractScript({
      ...extractOptions,
      parsed: parse(fs.readFileSync(declaration, "utf-8"), declaration),
      scriptLang: ScriptLang.ts,
    });
    return {
      text,
      extension,
      mappings: [],
      // As for any library's declarations: problems in one are not the user's,
      // eg names an older version of these tools wrote.
      diagnosticDirectives: isPackageTemplate(fileName, opts)
        ? {
            unusedExpectDirectiveDiagnostics: [],
            directives: [
              [0, 0, 0, text.length, DiagnosticDirectivePolicy.Ignore],
            ],
          }
        : undefined,
    };
  }

  const { text, mappings, directives } = extractScript({
    ...extractOptions,
    parsed: parse(content, fileName),
  });
  return {
    text,
    extension: getExtension(fileName, extractOptions.scriptLang, opts),
    mappings,
    diagnosticDirectives: directives && {
      unusedExpectDirectiveDiagnostics: [],
      directives,
    },
  };
}

/** A CSS module's default export: an object of its class and id names. */
function transformCSSModule(content: string) {
  const writer = new SpanMapWriter(content, scriptFeatures);
  // Named, for an import's name to navigate to where the file starts.
  writer
    .write("const ")
    .alias({ start: 0, end: 0 }, "styles", SpanMapFeature.Definition)
    .write(" = ");
  writeStyleModule(
    writer,
    findStyleSelectors(content),
    "{} as any",
    ScriptLang.ts,
  );
  writer.write(";\nexport default styles;\n");
  return writer.end();
}

/**
 * The extension of what stands in for a file. TypeScript refuses one that is
 * not in the module format its declaration would be emitted in (TS18125), even
 * for a file it does not emit.
 */
function getExtension(
  fileName: string,
  lang: ScriptLang,
  { declarations }: TransformOptions,
): VirtualExtension {
  if (declarations) {
    const { rootDir, dir } = declarations;
    const output = path.join(dir, path.relative(rootDir, fileName));
    const isModule = Project.isModule(path.dirname(output));
    if (isModule !== Project.isModule(path.dirname(fileName))) {
      return `.${isModule ? "m" : "c"}${lang}`;
    }
  }
  return `.${lang}`;
}

/** A config can have any name, eg one that a `tsconfig.json` references. */
export function getDefaultScriptLang(configFileName: string) {
  return configFileName && !/^jsconfig\b/.test(path.basename(configFileName))
    ? ScriptLang.ts
    : ScriptLang.js;
}

/**
 * Whether a template is a package's rather than the project's own: installed,
 * in the project's output, or outside what its config includes.
 */
function isPackageTemplate(
  fileName: string,
  { configFileName, outputDirs }: TransformOptions,
) {
  return (
    nodeModulesReg.test(fileName) ||
    !!outputDirs?.some((dir) => isWithin(dir, fileName)) ||
    (!!configFileName && !Project.getProjectFiles(configFileName).has(fileName))
  );
}

/** A `/// <reference path>` to `file`, which resolves from `dir`. */
function relativePath(dir: string, file: string) {
  // Across windows drives there is no relative path.
  const rel = path.relative(dir, file);
  return (path.isAbsolute(rel) ? file : rel).replace(/\\/g, "/");
}
