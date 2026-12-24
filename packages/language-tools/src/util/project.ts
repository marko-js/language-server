import type * as Core from "@marko/compiler/core";
import * as bundledProject from "@marko/compiler/project";
import fs from "fs";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

import { ScriptLang } from "../extractors/script/script-lang";
import { getTemplateDeclaration } from "./get-template-declaration";
import { stripComments } from "./strip-comments";

export interface Meta {
  /** The compiler's core entry: the bundle's, or the project's once it compiles. */
  core?: typeof Core;
  config: {
    cache: Map<any, any>;
    translator: bundledProject.Translator & {
      preferAPI?: string;
      runtimeTypes?: string;
      [x: string]: unknown;
    };
  };
  /** Where the translator was loaded from, when the project installs it. */
  translatorFile?: string;
  runtime?: string;
  /** Its compiler projects by root, which outlive what `config.cache` keeps. */
  projects?: Map<string, bundledProject.Project>;
}

// `marko.internal.d.ts` ships in this package, next to the `dist/` bundle that
// loads it. Resolving it as a module id would instead search the *consumer's*
// `node_modules`, which under pnpm only exposes their direct dependencies.
export let internalTypesFile = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../marko.internal.d.ts",
);
let defaultMeta: Meta | undefined;
let defaultMarkoTypesFile: string | undefined;
let bundledTypesDir: string | undefined;
const modulePartsReg = /^((?:@[^/]+\/)?[^/]+)(?:\/(.+))?$/;
export const nodeModulesReg = /[/\\]node_modules[/\\]/;
// A file's package in the last `node_modules` on its path, and its path there.
const packageFileReg =
  /^.*[/\\]node_modules[/\\]((?:@[^/\\]+[/\\])?[^/\\.][^/\\]*)[/\\](.+)$/;
const metaByDir = new Map<string, Meta>();
/** The packages a directory's compiler and translator are resolved through. */
const markoPackages = new Set([
  "@marko/compiler",
  "marko",
  "@marko/runtime-tags",
]);
const configsByFile = new Map<string, any>();
const projectFilesByConfig = new Map<string, ProjectFiles>();
const packageFilesByDir = new Map<string, string | undefined>();
const metaByTranslator = new Map<string, Meta>();
const compilersByProject = new WeakMap<bundledProject.Project, Core.Compiler>();

export function getCache(dir?: string) {
  return getMeta(dir).config.cache!;
}

export function getConfig(dir?: string) {
  return getMeta(dir).config;
}

export function getTagLookup(dir: string) {
  return getProject(getMeta(dir), dir).lookup(dir);
}

/** A project and its dependencies must be read by the same compiler instance. */
export function getProjectAPI(dir: string) {
  const entry = resolveCompilerFile(dir, "project");
  if (entry) {
    // A project loads the translator too, with no reason why one does not.
    loadMeta(dir);
    return {
      api: createRequire(import.meta.url)(entry) as typeof bundledProject,
    };
  }
  if (
    resolveCompilerFile(dir, "package.json") ||
    resolveInstalled(dir, getRuntimePackage(dir) + "/package.json")
  ) {
    throw new Error(
      `Marko requires @marko/compiler/project, which the compiler installed for ${dir} is too old to have. Update marko and @marko/compiler together, then restart your editor's language servers.`,
    );
  }
  if (defaultMeta)
    return { api: bundledProject, translator: defaultMeta.config.translator };
  throw new Error(
    `Cannot find module "marko" from "${dir}": install it in the project.`,
  );
}

/** The projects a config's templates are read in, or why one can not be, by directory. */
export type ProjectScopes = ReadonlyMap<string, bundledProject.Project | Error>;

/**
 * The project for the closest of `scopes` around a directory, whose tags all
 * come from it. Files outside a configured project use the nearest package.
 */
export function getCompilerProject(dir: string, scopes?: ProjectScopes) {
  for (let cur = dir; scopes; cur = path.dirname(cur)) {
    const scope = scopes.get(cur);
    if (scope instanceof Error) throw scope;
    if (scope) return scope;
    if (cur === path.dirname(cur)) break;
  }
  return getProject(loadMeta(dir), dir);
}

function getProject(meta: Meta, dir: string) {
  const { config } = meta;
  let byDir = config.cache.get(getProject) as
    Map<string, bundledProject.Project> | undefined;
  if (!byDir) config.cache.set(getProject, (byDir = new Map()));
  let project = byDir.get(dir);
  if (!project) {
    const pkg = findUp(dir, ["package.json", "node_modules"]);
    const root = pkg ? path.dirname(pkg) : dir;
    const projects = (meta.projects ??= new Map());
    project = projects.get(root);
    if (!project) {
      if (meta === defaultMeta) {
        project = new bundledProject.Project({
          root,
          translator: config.translator,
        });
      } else {
        const { api } = getProjectAPI(dir);
        project = new api.Project({ root });
      }
      projects.set(root, project);
    }
    byDir.set(dir, project);
  }
  return project;
}

/** Analyzes and prints a project's templates, on the project its lookups come from. */
export function getCoreCompiler(dir: string) {
  const meta = getMeta(dir);
  const project = getProject(meta, dir);
  let compiler = compilersByProject.get(project);
  if (!compiler) {
    const core = (meta.core ??= createRequire(import.meta.url)(
      resolveCompilerFile(dir, "core")!,
    ) as typeof Core);
    compilersByProject.set(project, (compiler = new core.Compiler(project)));
  }
  return compiler;
}

export interface RuntimeTypes {
  /**
   * The type reference that loads the Marko runtime types, eg `marko`. By name,
   * as TypeScript then loads several copies of one version once.
   */
  markoTypesSpecifier: string;
  /**
   * The runtime types a bundle ships, to load by path when the project does
   * not install them.
   */
  markoTypesPath: string | undefined;
}

/** Whether a project installs `@marko/run`, whose context its `$global` is. */
export function hasMarkoRun(dir: string) {
  const { cache } = getConfig(dir);
  let byDir = cache.get(hasMarkoRun) as Map<string, boolean> | undefined;
  if (!byDir) cache.set(hasMarkoRun, (byDir = new Map()));
  let result = byDir.get(dir);
  if (result === undefined) {
    // Its `exports` leave out its package.json.
    result = !!findInstall(dir, "@marko/run");
    byDir.set(dir, result);
  }
  return result;
}

export function getRuntimeTypes(dir: string): RuntimeTypes {
  const { config, runtime } = getMeta(dir);
  let runtimeTypes = config.cache.get(getRuntimeTypes) as
    RuntimeTypes | undefined;
  if (runtimeTypes) return runtimeTypes;

  const markoTypesSpecifier =
    config.translator.runtimeTypes || runtime || "marko";
  const installedTypesFile = resolveTypesFile(markoTypesSpecifier, dir);
  runtimeTypes = {
    markoTypesSpecifier,
    markoTypesPath: installedTypesFile ? undefined : defaultMarkoTypesFile,
  };
  config.cache.set(getRuntimeTypes, runtimeTypes);
  return runtimeTypes;
}

/**
 * Resolve the declaration file a `/// <reference types>` for `specifier` loads,
 * from its package's `types` (or `typings`) field.
 */
export function resolveTypesFile(specifier: string, fromDir: string) {
  const [, pkgName, subPath] = modulePartsReg.exec(specifier) || [];
  const pkgFile =
    pkgName && resolveInstalled(fromDir, `${pkgName}/package.json`);
  if (!pkgFile) return;

  const pkgDir = path.dirname(pkgFile);
  const candidates = subPath
    ? [`${subPath}.d.ts`, `${subPath}/index.d.ts`]
    : [
        (() => {
          try {
            const pkg = JSON.parse(readFile(pkgFile) || "{}");
            return (pkg.types || pkg.typings) as string | undefined;
          } catch {
            return undefined;
          }
        })(),
        "index.d.ts",
      ];

  for (const candidate of candidates) {
    if (candidate) {
      const file = path.join(pkgDir, candidate);
      if (fs.existsSync(file)) return file;
    }
  }
}

export function findScriptConfig(dir: string) {
  return findUp(dir, ["marko.json"]);
}

export function getScriptLang(
  fileName: string,
  defaultScriptLang: ScriptLang,
): ScriptLang {
  if (fileName.endsWith(".d.marko")) return ScriptLang.ts;

  const dir = path.dirname(fileName);
  const config = getConfig(dir);
  let cache = config.cache.get(getScriptLang) as
    Map<string, ScriptLang | undefined> | undefined;
  if (!cache) config.cache.set(getScriptLang, (cache = new Map()));
  return (
    findScriptLang(dir, cache) ??
    (/[/\\]node_modules[/\\]/.test(dir) ? ScriptLang.js : defaultScriptLang)
  );
}

/** What the closest `marko.json` says, if it does. */
function findScriptLang(
  dir: string,
  cache: Map<string, ScriptLang | undefined>,
): ScriptLang | undefined {
  if (cache.has(dir)) return cache.get(dir);
  let scriptLang: ScriptLang | undefined;
  const file = path.join(dir, "marko.json");
  if (fs.existsSync(file)) {
    const markoConfig = tryParseJSONWithComments(readFile(file) || "");
    const defined = markoConfig?.["script-lang"] ?? markoConfig?.scriptLang;
    if (defined !== undefined)
      scriptLang = defined === ScriptLang.ts ? ScriptLang.ts : ScriptLang.js;
  } else {
    const parent = path.dirname(dir);
    if (parent !== dir) scriptLang = findScriptLang(parent, cache);
  }
  cache.set(dir, scriptLang);
  return scriptLang;
}

/**
 * The tsconfig.json or jsconfig.json TypeScript reads a file in `dir` with:
 * the nearest at or above it.
 */
export function findConfigFile(dir: string) {
  return findUp(dir, ["tsconfig.json", "jsconfig.json"]);
}

/**
 * Whether TypeScript reads `.marko` files in a project, through a content
 * mapper its config (or one it extends) names.
 */
export function readsTemplates(configFile: string) {
  return !!getContentMappers(configFile)?.some((mapper) => {
    const { extensions } = (mapper || {}) as { extensions?: unknown };
    return Array.isArray(extensions) && extensions.includes(".marko");
  });
}

/** The files a config names as its project's own. */
interface ProjectFiles {
  /** Its `files` and `include` (by default its directory), as absolute paths. */
  included: string[];
  excluded: string[];
  has(file: string): boolean;
}

/** Reads which files are a project's own from its config, as TypeScript does. */
export function getProjectFiles(configFile: string): ProjectFiles {
  let project = projectFilesByConfig.get(configFile);
  if (project) return project;

  const read = (key: string, fallback: string[] = []) => {
    const found = getConfigValue(configFile, key) || {
      value: fallback,
      configFile,
    };
    return ([] as unknown[])
      .concat(found.value)
      .filter((spec) => typeof spec === "string")
      .map((spec) =>
        path.resolve(
          path.dirname(found.configFile),
          spec.replace(/^\$\{configDir\}/, path.dirname(configFile)),
        ),
      );
  };
  const files = read("files");
  const include = read(
    "include",
    getConfigValue(configFile, "files") ? [] : ["**/*"],
  );
  const exclude = read("exclude");
  const includeRegs = include.map((file) =>
    // A name without an extension or wildcard is a directory's.
    patternToRegExp(
      /[.*?]/.test(path.basename(file)) ? file : path.join(file, "**/*"),
    ),
  );
  const excludeRegs = exclude.map((file) => patternToRegExp(file, true));
  project = {
    included: [...files, ...include],
    excluded: exclude,
    has(file) {
      const name = toMatch(file);
      const matches = (reg: RegExp) => reg.test(name);
      return (
        files.includes(path.resolve(file)) ||
        (includeRegs.some(matches) && !excludeRegs.some(matches))
      );
    },
  };
  projectFilesByConfig.set(configFile, project);
  return project;
}

/** Matches what TypeScript does with an `include`, or `exclude`, pattern. */
function patternToRegExp(pattern: string, isExclude = false) {
  const source = pattern
    .split(path.sep)
    .map((name) => {
      // An `include` finds a hidden file or directory only by its dot.
      if (name === "**") return isExclude ? "(?:.+/)?" : "(?:[^/.][^/]*/)*";
      const hidden = !isExclude && /^[*?]/.test(name) ? "(?!\\.)" : "";
      return `${hidden}${name
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/[*?]/g, (wildcard) =>
          wildcard === "*" ? "[^/]*" : "[^/]",
        )}/`;
    })
    .join("");
  return new RegExp(
    `^${source}${isExclude ? "" : "$"}`,
    path.sep === "/" ? "" : "i",
  );
}

/** A path as `patternToRegExp` matches it: each name with a `/` after. */
function toMatch(file: string) {
  return `${file.replaceAll(path.sep, "/")}/`;
}

function cachedConfig(file: string) {
  if (!configsByFile.has(file)) configsByFile.set(file, readConfig(file));
  return configsByFile.get(file);
}

/**
 * The content of a tsconfig.json or jsconfig.json, if it parses, read as
 * TypeScript reads it: a byte order mark, comments and trailing commas allowed.
 */
export function readConfig(configFile: string) {
  const content = readFile(configFile)?.replace(/^\uFEFF/, "") || "";
  return tryParseJSONWithComments(content, true);
}

/**
 * Reports paths changed on disk to the compilers, which read them again.
 * `moved` says one came or went, or a Marko config changed, which what is
 * kept for each directory also depends on.
 */
export function invalidate(paths: string[], moved: boolean) {
  if (defaultMeta) invalidateMeta(defaultMeta, paths, moved);
  for (const meta of metaByTranslator.values()) {
    invalidateMeta(meta, paths, moved);
  }
}

function invalidateMeta(meta: Meta, paths: string[], moved: boolean) {
  if (moved) meta.config.cache.clear();
  if (meta.projects) {
    for (const project of meta.projects.values()) {
      void project.invalidate(paths);
    }
  }
}

/** Has the compilers check on disk for changes to what they have read. */
export async function revalidate() {
  for (const meta of [defaultMeta, ...metaByTranslator.values()]) {
    for (const project of meta?.projects?.values() || []) {
      await project.revalidate();
    }
  }
}

export function clearCaches() {
  clearConfigCaches();
  if (defaultMeta) {
    clearCacheForMeta(defaultMeta);
  }

  metaByDir.clear();
  for (const project of metaByTranslator.values()) {
    clearCacheForMeta(project);
  }
  metaByTranslator.clear();
}

/** Forget what each directory uses, but not the compilers. */
export function clearDirectories() {
  metaByDir.clear();
  for (const meta of [defaultMeta, ...metaByTranslator.values()]) {
    meta?.config.cache.delete(getScriptLang);
  }
}

/** Forget the config and package.json files read, eg as a project opens again. */
export function clearConfigCaches() {
  configsByFile.clear();
  projectFilesByConfig.clear();
  clearPackageFiles();
}

/** Look for each directory's package.json again, eg for one a build added. */
export function clearPackageFiles() {
  packageFilesByDir.clear();
}

/** For a bundle that ships `marko.internal.d.ts` somewhere else. */
export function setInternalTypesFile(file: string) {
  internalTypesFile = file;
}

/** For a bundle that ships Marko's runtime types, for projects without them. */
export function setDefaultMarkoTypesFile(file: string) {
  defaultMarkoTypesFile = file;
  // The extension ships declarations for both runtimes under the same
  // node_modules. These are type-only packages, with no installed compiler.
  bundledTypesDir = path.dirname(path.dirname(file)) + path.sep;
}

/**
 * For a bundle that ships a compiler, for projects without one: its translator,
 * and its core entry where the bundle analyzes templates.
 */
export function setDefaultCompilerMeta(
  translator: Meta["config"]["translator"],
  core?: typeof Core,
) {
  defaultMeta = { core, config: { cache: new Map(), translator } };
}

function getMeta(dir?: string): Meta {
  if (!dir) {
    if (!defaultMeta) {
      throw new Error(
        "@marko/compiler must be installed or compiler registered.",
      );
    }

    return defaultMeta;
  }

  try {
    return loadMeta(dir);
  } catch (err) {
    // Keep editor features available during an incomplete install. The
    // mapper resolves its own project and reports the install error.
    if (defaultMeta) return defaultMeta;
    throw err;
  }
}

function loadMeta(dir: string): Meta {
  if (defaultMeta && bundledTypesDir && dir.startsWith(bundledTypesDir))
    return defaultMeta;
  let cached = metaByDir.get(dir);
  if (!cached) {
    // Resolve once per package. Its runtime may be hoisted to a workspace.
    const context = findMarkoContext(dir);
    if (context && context !== dir) cached = loadMeta(context);
    else if (!context && defaultMeta) cached = defaultMeta;
    else cached = resolveMeta(dir);
    metaByDir.set(dir, cached);
    // None between has a package of its own, so all of them use this one.
    if (context) {
      for (let cur = dir; cur !== context; cur = path.dirname(cur))
        metaByDir.set(cur, cached);
    }
  }

  return cached;
}

export function hasMarkoInstall(dir: string) {
  const nodeModules = path.join(dir, "node_modules");
  for (const name of markoPackages) {
    if (fs.existsSync(path.join(nodeModules, name))) return true;
  }
  return false;
}

function findMarkoContext(dir: string) {
  let root: string | undefined;
  for (let cur = dir; ;) {
    if (cur !== dir && metaByDir.has(cur)) {
      return metaByDir.get(cur) === defaultMeta ? cur : root || cur;
    }
    if (fs.existsSync(path.join(cur, "node_modules")) && hasMarkoInstall(cur))
      return root || cur;
    if (!root && fs.existsSync(path.join(cur, "package.json"))) root = cur;
    const parent = path.dirname(cur);
    if (parent === cur) return;
    cur = parent;
  }
}

function resolveMeta(dir: string): Meta {
  const require = createRequire(path.join(dir, "_.js"));
  const compiler = resolveCompilerFile(dir, "package.json");
  if (!compiler) {
    throw new Error(
      `Cannot find module "marko" from "${dir}": install it in the project.`,
    );
  }
  const runtime = getRuntimePackage(dir);
  const translatorPath = resolveInstalled(dir, runtime + "/translator");
  if (!translatorPath)
    throw new Error(`Cannot resolve ${runtime}/translator from ${dir}.`);
  markoPackages.add(runtime);
  const key = compiler + "\0" + runtime + "\0" + translatorPath;
  let cached = metaByTranslator.get(key);
  if (!cached) {
    let translator: Meta["config"]["translator"];
    try {
      translator = require(translatorPath);
    } catch (cause) {
      throw new Error(
        `The ${runtime} installed for ${dir} does not load with its @marko/compiler. Update marko and @marko/compiler together, then restart your editor's language servers.`,
        { cause },
      );
    }
    cached = {
      config: { cache: new Map(), translator },
      translatorFile: translatorPath,
      runtime,
    };
    metaByTranslator.set(key, cached);
  }

  return cached;
}

/**
 * What a template in `dir` imports a tag's file by: the package specifier
 * where that finds the same file from `dir`, else the path (of what types it,
 * for what a linked package built).
 */
export function getTagFileImport(dir: string, file: string): string {
  const isPath = path.isAbsolute(file);
  let declaration: string | undefined;
  if (!isPath) {
    if (file[0] === ".") return file;
  } else if (!nodeModulesReg.test(file)) {
    // The project's own files need no package. What a linked package built
    // does: by its path, TypeScript would build it again.
    if (findPackage(path.dirname(file)) === findPackage(dir)) return file;
    declaration = getTemplateDeclaration(file, false);
    if (!declaration) return file;
  }

  const meta = getMeta(dir);
  let importsByDir = meta.config.cache.get(getTagFileImport) as
    Map<string, Map<string, string>> | undefined;
  if (!importsByDir) {
    meta.config.cache.set(getTagFileImport, (importsByDir = new Map()));
  }
  let imports = importsByDir.get(dir);
  if (!imports) importsByDir.set(dir, (imports = new Map()));
  let imported = imports.get(file);
  if (imported === undefined) {
    if (isPath) {
      // A path breaks in a published declaration, but a linked package whose
      // `exports` rename its template is too rare to search them for its name.
      const specifier = getPackageFile(dir, file);
      imported =
        specifier && findsFile(dir, specifier, tryRealpath(file))
          ? specifier
          : declaration?.endsWith(".ts")
            ? // TypeScript imports a `.ts` file by `.js`.
              `${declaration.slice(0, -2)}js`
            : file;
    } else {
      const resolved =
        meta.translatorFile && tryResolve(meta.translatorFile, file);
      imported = !resolved || findsFile(dir, file, resolved) ? file : resolved;
    }
    imports.set(file, imported);
  }

  return imported;
}

/** What another package's file, installed or linked, is named by from `dir`. */
function getPackageFile(dir: string, file: string) {
  let [, name, subPath] = packageFileReg.exec(file) || [];
  if (!name) {
    const pkgDir = findPackage(path.dirname(file));
    if (!pkgDir || pkgDir === findPackage(dir)) return;
    name = cachedConfig(path.join(pkgDir, "package.json")).name;
    subPath = path.relative(pkgDir, file);
  }
  return `${name}/${subPath}`.replace(/\\/g, "/");
}

/** The directory of the package `dir` is in: one with a name. */
function findPackage(dir: string): string | undefined {
  const file = findPackageFile(dir);
  if (!file) return;
  const pkgDir = path.dirname(file);
  if (cachedConfig(file)?.name) return pkgDir;
  const parent = path.dirname(pkgDir);
  return parent === pkgDir ? undefined : findPackage(parent);
}

/**
 * Resolve a file of the compiler a project in `dir` compiles templates with:
 * its own `@marko/compiler`, else the one its runtime installs.
 */
export function resolveCompilerFile(dir: string, file: string) {
  const request = `@marko/compiler/${file}`;
  const direct = findInstall(dir, "@marko/compiler");
  if (direct) return tryResolve(path.join(direct, "_.js"), request);
  const runtime = resolveInstalled(
    dir,
    getRuntimePackage(dir) + "/package.json",
  );
  return runtime && resolveInstalled(path.dirname(runtime), request);
}

/**
 * Resolve a package's `specifier` from `dir` as TypeScript does: through the
 * `node_modules` above `dir` only, not `NODE_PATH`.
 */
export function resolveInstalled(dir: string, specifier: string) {
  const [, pkgName] = modulePartsReg.exec(specifier) || [];
  const installed = pkgName && findInstall(dir, pkgName);
  if (installed) return tryResolve(path.join(installed, "_.js"), specifier);
}

// Resolve at the install so a later nested install has its own Node cache key.
function findInstall(dir: string, name: string) {
  const subpath = path.join("node_modules", name);
  for (;;) {
    if (fs.existsSync(path.join(dir, subpath))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return;
    dir = parent;
  }
}

/** Whether `specifier` resolves to `file` (a realpath) from `dir`. */
function findsFile(dir: string, specifier: string, file: string | undefined) {
  return !!file && resolveInstalled(dir, specifier) === file;
}

export function tryResolve(fromFile: string, request: string) {
  try {
    return createRequire(fromFile).resolve(request);
  } catch {
    return undefined;
  }
}

function tryRealpath(file: string) {
  try {
    return fs.realpathSync(file);
  } catch {
    return undefined;
  }
}

function clearCacheForMeta(meta: Meta) {
  meta.config.cache.clear();
  meta.projects = undefined;
}

function findUp(dir: string, names: string[]) {
  let cur = dir;
  while (true) {
    for (const name of names) {
      const file = path.join(cur, name);
      if (fs.existsSync(file)) return file;
    }
    const parent = path.dirname(cur);
    if (parent === cur) return;
    cur = parent;
  }
}

/** The `contentMappers` of a config, or else of the last config it extends. */
function getContentMappers(configFile: string): unknown[] | undefined {
  const contentMappers = getConfigValue(configFile, "contentMappers")?.value;
  return Array.isArray(contentMappers) ? contentMappers : undefined;
}

/**
 * A config's own value for `key`, else that of the last config it extends
 * with one, with the config that sets it.
 */
function getConfigValue(
  configFile: string,
  key: string,
  seen = new Set<string>(),
): { value: unknown; configFile: string } | undefined {
  // In case the configs extend each other.
  if (seen.has(configFile)) return;
  seen.add(configFile);

  const config = cachedConfig(configFile);

  if (config?.[key] !== undefined) return { value: config[key], configFile };
  const bases = ([] as unknown[]).concat(config?.extends ?? []);
  for (let i = bases.length; i--;) {
    const base = resolveExtendedConfig(bases[i], configFile);
    const found = base && getConfigValue(base, key, seen);
    if (found) return found;
  }
}

/** The config an entry of `fromFile`'s `extends` names. */
export function resolveExtendedConfig(specifier: unknown, fromFile: string) {
  if (typeof specifier !== "string") return;
  if (specifier[0] === "." || path.isAbsolute(specifier)) {
    const file = path.resolve(path.dirname(fromFile), specifier);
    return fs.existsSync(file) ? file : `${file}.json`;
  }

  const require = createRequire(fromFile);
  const requests = [specifier, `${specifier}/tsconfig.json`];
  const installed = findInstall(path.dirname(fromFile), specifier);
  if (installed) {
    // A package without `exports` can name its config.
    const dir = path.join(installed, "node_modules", specifier);
    const pkg = cachedConfig(path.join(dir, "package.json"));
    if (typeof pkg?.tsconfig === "string" && !pkg.exports) {
      requests.unshift(path.join(dir, pkg.tsconfig));
    }
  }
  for (const request of requests) {
    try {
      return require.resolve(request);
    } catch {
      // Try the next.
    }
  }
}

/** Whether a `.js` file in `dir` is an ES module. */
export function isModule(dir: string) {
  const pkgFile = findPackageFile(dir);
  return !!pkgFile && cachedConfig(pkgFile)?.type === "module";
}

/** The nearest package.json at or above `dir`, which every template asks for. */
function findPackageFile(dir: string): string | undefined {
  if (packageFilesByDir.has(dir)) return packageFilesByDir.get(dir);
  let file: string | undefined = path.join(dir, "package.json");
  if (!fs.existsSync(file)) {
    const parent = path.dirname(dir);
    file = parent === dir ? undefined : findPackageFile(parent);
  }
  packageFilesByDir.set(dir, file);
  return file;
}

function readFile(file: string) {
  try {
    return fs.readFileSync(file, "utf-8");
  } catch {
    return undefined;
  }
}

// Reads marko.json as Marko's compiler does: comments, but no trailing commas
// (unless `trailingCommas`, as TypeScript reads its configs).
function tryParseJSONWithComments(content: string, trailingCommas?: boolean) {
  try {
    const json = stripComments(content);
    return JSON.parse(trailingCommas ? stripTrailingCommas(json) : json);
  } catch {
    return undefined;
  }
}

/** Blanks out each comma that ends an object or array, outside strings. */
function stripTrailingCommas(json: string) {
  let result = "";
  let copied = 0;
  for (let i = 0; i < json.length; i++) {
    const char = json[i];
    if (char === '"') {
      while (++i < json.length && json[i] !== '"') {
        if (json[i] === "\\") i++;
      }
    } else if (char === ",") {
      let next = i + 1;
      while (next < json.length && " \t\r\n".includes(json[next])) next++;
      if (json[next] === "}" || json[next] === "]") {
        result += json.slice(copied, i) + " ";
        copied = i + 1;
      }
    }
  }
  return copied ? result + json.slice(copied) : json;
}

// Project selects its own translator. The mapper also needs the runtime’s types
// and the module that resolves declarations private to the translator.
export function getRuntimePackage(dir: string) {
  const file = findUp(dir, ["package.json"]);
  const pkg = file && cachedConfig(file);
  if (
    pkg &&
    !pkg.dependencies?.marko &&
    !pkg.devDependencies?.marko &&
    !pkg.peerDependencies?.marko
  ) {
    for (const deps of [
      pkg.dependencies,
      pkg.peerDependencies,
      pkg.devDependencies,
    ]) {
      for (const name in deps) {
        if (/^(?:@marko\/|marko-)runtime-/.test(name)) return name;
      }
    }
  }
  return "marko";
}
