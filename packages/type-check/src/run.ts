import { Project } from "@marko/language-tools";
import { spawnSync } from "child_process";
import fs from "fs";
import { createRequire } from "module";
import path from "path";
import { pathToFileURL } from "url";

export interface Options {
  /**
   * The command line, read as `tsc --build` reads it: the projects to build
   * (by default the nearest config from the cwd) and options passed through.
   */
  args?: string[];
  /**
   * The directory of the TypeScript package to build with (`typescript`, or
   * `tsrs`); by default the project's own tsrs, else its `typescript`.
   */
  typescript?: string;
}

interface ProjectInfo {
  configFile: string;
  /** The projects it references, and those they do. */
  references: Set<ProjectInfo>;
  /** Whether another project of the build references it. */
  isReferenced: boolean;
  /** The templates it emits, with any hand written `.d.marko` files. */
  templates: string[];
  /** Whether any is only imported, not named by the config. */
  importsTemplates: boolean;
  /** The written declaration of each that is typed by one, by template. */
  declarations: Map<string, string>;
  /** The real path of every `.marko` file its program reads. */
  inputs: Set<string>;
  /** The real paths of what it, and each project it references, builds. */
  owned: Set<string>;
  /** A JavaScript file a template uses that the config leaves out. */
  missingFile: string | undefined;
  outDir: string | undefined;
  declarationDir: string | undefined;
  rootDir: string;
  buildInfoFile: string | undefined;
  noEmitOnError: boolean;
  hasMarkoMapper: boolean;
}

/** The `tsc --build` options that change what `mtc` writes. */
interface BuildFlags {
  clean: boolean;
  dry: boolean;
  force: boolean;
  watch: boolean;
  /** These override the config's, when given. */
  noEmit: boolean | undefined;
  declaration: boolean | undefined;
  emitDeclarationOnly: boolean | undefined;
}

/**
 * The `tsc --build` options that take a value, by lowercased name; any other
 * takes an optional `true` or `false`. `-p` is mtc's own.
 */
const valueOptions = new Set([
  "builders",
  "checkers",
  "generatecpuprofile",
  "generatetrace",
  "locale",
  "pprofdir",
  "project",
]);
/** The short names of the options read here. */
const shortOptions = new Map([
  ["d", "dry"],
  ["f", "force"],
  ["p", "project"],
  ["w", "watch"],
]);

const markoFileReg = /\.marko$/;
const nodeModulesReg = /[/\\]node_modules[/\\]/;
const markoDefinitionReg = /\.d\.marko$/;

/**
 * Builds a project with TypeScript, then writes each template with its
 * types stripped beside the emitted JavaScript. Resolves to the exit code.
 */
export default async function run(opts: Options = {}): Promise<number> {
  realPaths.clear();
  const args = readArgs(opts.args || []);
  if (typeof args === "string") {
    console.error(args);
    return 1;
  }

  const { tscArgs, flags } = args;
  const configFiles = args.projects.map(getConfigFile);
  if (!configFiles.length) {
    const configFile = Project.findConfigFile(process.cwd());
    if (!configFile) {
      console.error("Could not find a tsconfig.json or jsconfig.json.");
      return 1;
    }
    configFiles.push(configFile);
  }

  for (const configFile of configFiles) {
    if (!fs.existsSync(configFile)) {
      console.error(`Project does not exist: ${configFile}`);
      return 1;
    }

    if (!configFile.endsWith(".json")) {
      // `tsc --build` checks whole projects; a run scoped to some files would
      // report on files the caller did not name.
      console.error(
        `mtc builds a whole project; expected a tsconfig.json or jsconfig.json, or a directory with one, not ${configFile}`,
      );
      return 1;
    }
  }

  const projectDir = path.dirname(configFiles[0]);
  const ts = resolveTypeScript(opts.typescript, projectDir);
  if (!ts) {
    const found = readPackage("typescript", projectDir)?.version;
    console.error(
      `@marko/type-check requires TypeScript or tsrs 7.1 or later${found ? `, and found typescript ${found}` : ""}. Install \`typescript@latest\` in the project, or \`tsrs@latest\` beside an older TypeScript that other tools need.`,
    );
    return 1;
  }

  if (flags.watch) {
    console.error(
      `mtc does not watch. To type check as files change, run \`${ts.command} --build --watch --runExternalCode\`.`,
    );
    return 1;
  }

  // Listing takes a fraction of the time, but may find an import that is not
  // one: a build with any that matters here is read again as it is.
  let projects = await readProjects(ts, configFiles, flags, true);
  let conflict = findConflict(projects);
  if (conflict || projects.some((project) => project.importsTemplates)) {
    projects = await readProjects(ts, configFiles, flags, false);
    conflict = findConflict(projects);
  }
  if (!projects.some((project) => project.hasMarkoMapper)) {
    console.error(
      `${configFiles.map((file) => path.relative(process.cwd(), file)).join(", ")} ${configFiles.length > 1 ? "do" : "does"} not have TypeScript read .marko files. Add:\n\n  "contentMappers": [{ "package": "@marko/language-tools", "extensions": [".marko"] }]\n`,
    );
    return 1;
  }

  // Of the entire build, before writing or cleaning any of its projects.
  if (conflict) {
    console.error(conflict);
    return 1;
  }

  const build = (configFiles: string[], stdio: "ignore" | "inherit") =>
    spawnSync(
      process.execPath,
      [ts.bin, "--build", ...configFiles, "--runExternalCode", ...tscArgs],
      { stdio },
    ).status ?? 1;

  // A project that uses the output of one it references finds a template there
  // by its file, which TypeScript does not emit: one without its templates (on
  // a first build) is built ahead of those. The build of them all reports it.
  const ahead = new Set(flags.clean ? [] : projects.filter(isMissingTemplates));
  while (ahead.size) {
    const batch = [...ahead].filter(
      ({ references }) => ![...references].some((it) => ahead.has(it)),
    );
    const exitCode = build(
      batch.map((project) => project.configFile),
      "ignore",
    );
    for (const project of batch) {
      ahead.delete(project);
      for (const fileName of project.templates) {
        const outFile = templateOutput(project, fileName);
        if (!outFile || !wasEmitted(project, exitCode, fileName)) continue;
        try {
          writeIfChanged(outFile, await getOutput(fileName));
        } catch {
          // Reported below.
        }
      }
    }
  }

  const exitCode = build(configFiles, "inherit");
  if (flags.dry || (flags.clean && exitCode)) return exitCode;

  let failed = false;
  for (const project of projects) {
    const writesTemplates = project.outDir !== undefined;
    if (
      writesTemplates &&
      !flags.clean &&
      !project.declarationDir &&
      project.templates.length
    ) {
      console.warn(
        `${path.relative(process.cwd(), project.configFile)}: templates are emitted without types; set "declaration": true to emit them.`,
      );
    }

    if (writesTemplates && !flags.clean && project.missingFile) {
      console.warn(
        `${path.relative(process.cwd(), project.configFile)}: ${path.relative(process.cwd(), project.missingFile)} is part of a template, and is not emitted; set "allowJs": true to emit JavaScript files.`,
      );
    }

    for (const fileName of project.templates) {
      // The declaration TypeScript emits for one written by hand names that.
      const declaration = project.declarations.get(fileName);
      const declarationFile =
        declaration && getDeclarationFile(project, fileName);
      // Emitted beside its template, it would be the one written by hand.
      if (
        declarationFile &&
        realPath(declarationFile) !== realPath(declaration)
      ) {
        if (flags.clean) {
          fs.rmSync(declarationFile, { force: true });
        } else if (wasEmitted(project, exitCode, fileName, declaration)) {
          writeIfChanged(
            declarationFile,
            fs.readFileSync(declaration, "utf-8"),
          );
        }
      }

      const outFile = templateOutput(project, fileName);
      if (!outFile) continue;
      if (flags.clean) {
        fs.rmSync(outFile, { force: true });
        continue;
      }
      if (!wasEmitted(project, exitCode, fileName)) continue;
      if (markoDefinitionReg.test(fileName)) {
        // It ships in place of the one TypeScript emits for it.
        fs.rmSync(`${outFile.slice(0, -".marko".length)}.d.marko.ts`, {
          force: true,
        });
      }
      // A template written since it last changed is up to date.
      if (!flags.force && isNewer(outFile, fileName)) continue;

      // Reports only a template that does not parse. The rest that Marko's
      // compiler checks (eg an unknown tag) is deliberately left to the build.
      try {
        writeIfChanged(outFile, await getOutput(fileName));
      } catch (err) {
        failed = true;
        // A compile error's message names where it is, and its frame shows it.
        const { frame } = err as { frame?: string };
        console.error(
          err instanceof Error
            ? frame
              ? `${err.message}\n${frame}`
              : err.message
            : err,
        );
      }
    }
  }

  return exitCode || (failed ? 1 : 0);
}

/** Whether a project that others may use lacks a template it would write. */
function isMissingTemplates(project: ProjectInfo) {
  return (
    project.isReferenced &&
    project.templates.some((fileName) => {
      const outFile = templateOutput(project, fileName);
      return !!outFile && !fs.existsSync(outFile);
    })
  );
}

/** What a template ships as: its types stripped, unless they are all it has. */
async function getOutput(fileName: string) {
  if (markoDefinitionReg.test(fileName)) {
    return fs.readFileSync(fileName, "utf-8");
  }
  const { code } = await Project.getCoreCompiler(
    path.dirname(fileName),
  ).stripTypes(fileName, { rewriteRelativeImportExtensions: true });
  return code;
}

/** Says which output of a build would overwrite a source, or another output. */
function findConflict(projects: ProjectInfo[]) {
  const sources = new Set(
    projects.flatMap((project) => project.templates.map(realPath)),
  );
  const sourceByOutput = new Map<string, string>();
  for (const project of projects) {
    for (const file of project.templates) {
      const source = realPath(file);
      for (const output of [
        templateOutput(project, file),
        getDeclarationFile(project, file),
      ]) {
        if (!output) continue;
        const outputPath = realPath(output);
        if (sources.has(outputPath) || project.inputs.has(outputPath)) {
          return `Cannot build ${project.configFile}: output would overwrite input ${output}.`;
        }

        const other = sourceByOutput.get(outputPath);
        if (other && other !== source) {
          return `Cannot build ${project.configFile}: ${other} and ${source} would both write ${output}.`;
        }
        sourceByOutput.set(outputPath, source);
      }
    }
  }
}

function templateOutput(project: ProjectInfo, file: string) {
  const dir = markoDefinitionReg.test(file)
    ? project.declarationDir
    : project.outDir;
  return dir && path.join(dir, path.relative(project.rootDir, file));
}

/**
 * Whether TypeScript has emitted a template as it now is (or as `source`, the
 * declaration that types it), so that what is written for it goes with that. A
 * build that failed may not have reached it.
 */
function wasEmitted(
  project: ProjectInfo,
  exitCode: number,
  fileName: string,
  source = fileName,
) {
  if (!exitCode) return true;
  const declarationFile = getDeclarationFile(project, fileName);
  return (
    (!!declarationFile && isNewer(declarationFile, source)) ||
    // Written with every emit, though also when `noEmitOnError` prevents one.
    (!project.noEmitOnError &&
      !!project.buildInfoFile &&
      isNewer(project.buildInfoFile, source))
  );
}

/** Where TypeScript emits a template's declaration, if it emits them. */
function getDeclarationFile(project: ProjectInfo, fileName: string) {
  return (
    project.declarationDir &&
    path.join(
      project.declarationDir,
      path.relative(project.rootDir, declarationOf(fileName)),
    )
  );
}

function declarationOf(fileName: string) {
  return fileName.replace(markoFileReg, ".d.marko.ts");
}

/**
 * Reads the command line as `tsc --build` does (an option has one dash or
 * two, in any case, and anything else is a project), or says why it can not.
 */
function readArgs(argv: string[]) {
  // The TypeScript 6 `mtc` also took `--project=x`.
  const args = argv.flatMap((arg) => {
    const [, name, value] = /^(--?\w+)=([^]*)$/.exec(arg) || [];
    return name ? [name, value] : [arg];
  });
  const projects: string[] = [];
  const tscArgs: string[] = [];
  const options = new Map<string, boolean>();
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg[0] !== "-") {
      projects.push(arg);
      continue;
    }

    const name = arg.slice(arg[1] === "-" ? 2 : 1).toLowerCase();
    const option = shortOptions.get(name) ?? name;
    // `--display` (`-d`) of the TypeScript 6 `mtc`, as `--pretty`.
    const display = (name === "display" || name === "d") && args[i + 1];
    if (display === "codeframe" || display === "condensed") {
      tscArgs.push("--pretty", `${display === "codeframe"}`);
      i++;
      continue;
    }

    if (valueOptions.has(option)) {
      const value = args[++i];
      if (value === undefined) return `Option '${arg}' expects an argument.`;
      if (option === "project") projects.push(value);
      else tscArgs.push(arg, value);
    } else {
      tscArgs.push(arg);
      const value = args[i + 1];
      if (value === "true" || value === "false") tscArgs.push(args[++i]);
      options.set(option, value !== "false");
    }
  }

  const flags: BuildFlags = {
    clean: !!options.get("clean"),
    dry: !!options.get("dry"),
    force: !!options.get("force"),
    watch: !!options.get("watch"),
    noEmit: options.get("noemit"),
    declaration: options.get("declaration"),
    emitDeclarationOnly: options.get("emitdeclarationonly"),
  };
  return { projects, tscArgs, flags };
}

/** The config file of a project given on the command line. */
function getConfigFile(project: string) {
  const file = path.resolve(project);
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()) return file;
  const tsconfig = path.join(file, "tsconfig.json");
  return fs.existsSync(tsconfig) ? tsconfig : path.join(file, "jsconfig.json");
}

const realPaths = new Map<string, string>();

/**
 * Where a file is, or would be written, once links are followed: as of the
 * start of the run, which asks for each several times.
 */
function realPath(file: string): string {
  let result = realPaths.get(file);
  if (result === undefined) {
    try {
      result = fs.realpathSync.native(file);
    } catch {
      const dir = path.dirname(file);
      result =
        dir === file ? file : path.join(realPath(dir), path.basename(file));
    }
    realPaths.set(file, result);
  }
  return result;
}

/** Whether `file` was modified at or after `than` was modified, or put there. */
function isNewer(file: string, than: string) {
  const stat = fs.statSync(file, { throwIfNoEntry: false });
  if (!stat) return false;
  // A copy can keep the time its source was modified (as Docker's do).
  const { mtimeMs, ctimeMs } = fs.statSync(than);
  return stat.mtimeMs >= Math.max(mtimeMs, ctimeMs);
}

function writeIfChanged(file: string, content: string) {
  try {
    if (fs.readFileSync(file, "utf-8") === content) {
      // Unchanged, but now up to date with the template.
      const now = new Date();
      fs.utimesSync(file, now, now);
      return;
    }
    // A new file, since this one could be a hard link to a source.
    fs.rmSync(file);
  } catch {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  fs.writeFileSync(file, content);
}

/** Has the content mapper give only what templates may import. */
const LISTING_ENV = "MARKO_TYPE_CHECK_LISTING";

/**
 * The projects and the projects they reference, as TypeScript reads them
 * (including the `.marko` files the content mapper brings in). A `listing`
 * reads every file a project does, and maybe others.
 */
async function readProjects(
  ts: TypeScript,
  configFiles: string[],
  flags: BuildFlags,
  listing: boolean,
): Promise<ProjectInfo[]> {
  const syncAPI = createRequire(
    path.join(fs.realpathSync(ts.dir), "package.json"),
  ).resolve(`${ts.name}/sync`);
  const { API } = (await import(
    pathToFileURL(syncAPI).href
  )) as typeof import("typescript-7/sync");
  if (listing) process.env[LISTING_ENV] = "1";
  const api = new API({
    cwd: path.dirname(configFiles[0]),
    runExternalCode: true,
  });
  // A project is `undefined` while it is read (as when it references itself).
  const projects = new Map<string, ProjectInfo | undefined>();

  try {
    const visit = (file: string): ProjectInfo | undefined => {
      const configFile = resolveConfigFile(file);
      if (projects.has(configFile)) return projects.get(configFile);
      projects.set(configFile, undefined);

      const snapshot = api.createSnapshot({ openProjects: [configFile] });
      const project =
        snapshot.getConfiguredProject(configFile) ?? snapshot.getProjects()[0];
      // A referenced project that is not there is TypeScript's to report.
      if (!project) return;
      const { options, fileNames, projectReferences, raw } =
        project.parsedCommandLine as typeof project.parsedCommandLine & {
          raw?: { contentMappers?: { extensions?: string[] }[] };
        };

      // TypeScript leaves these files to the projects that build them.
      const owned = new Set<string>();
      const references = new Set<ProjectInfo>();
      for (const ref of projectReferences || []) {
        const referenced = visit(ref.path);
        if (!referenced) continue;
        referenced.isReferenced = true;
        for (const project of [referenced, ...referenced.references])
          references.add(project);
        for (const file of referenced.owned) owned.add(file);
      }

      const { program } = project;
      const roots = new Set<string>(fileNames);
      const sourceFiles = new Set<string>(program.getSourceFileNames());
      const files = [...new Set([...roots, ...sourceFiles])].filter((name) =>
        markoFileReg.test(name),
      );
      const rootDir = options.rootDir ?? path.dirname(configFile);
      const templates = files.filter(
        (name) =>
          !nodeModulesReg.test(name) &&
          !isOutside(rootDir, name) &&
          !owned.has(realPath(name)) &&
          (roots.has(name) ||
            !program.getSourceFileMetadata(name)?.isFromExternalLibrary),
      );
      const noEmit = flags.dry || (flags.noEmit ?? options.noEmit);
      const info: ProjectInfo = {
        configFile,
        references,
        isReferenced: false,
        templates,
        importsTemplates: templates.some((name) => !roots.has(name)),
        // Outside what the config includes, it is typed by the one beside it.
        declarations: new Map(
          templates
            .filter((name) => !roots.has(name))
            .map((name): [string, string] => [name, declarationOf(name)])
            .filter(([, declaration]) => sourceFiles.has(declaration)),
        ),
        inputs: new Set(files.map(realPath)),
        owned,
        missingFile: options.allowJs ? undefined : findSupportingJS(templates),
        outDir:
          noEmit || (flags.emitDeclarationOnly ?? options.emitDeclarationOnly)
            ? undefined
            : options.outDir,
        declarationDir:
          !noEmit &&
          ((flags.declaration ?? options.declaration) || options.composite)
            ? (options.declarationDir ?? options.outDir)
            : undefined,
        rootDir,
        // `--build` writes one for every project, incremental or not.
        buildInfoFile: api.getTsBuildInfoEmitOutputFilePath({
          ...options,
          incremental: true,
        }),
        noEmitOnError: !!options.noEmitOnError,
        hasMarkoMapper:
          files.length > 0 ||
          !!raw?.contentMappers?.some((mapper) =>
            mapper.extensions?.includes(".marko"),
          ),
      };
      for (const file of templates) {
        const output = templateOutput(info, file);
        owned.add(realPath(file));
        if (output) owned.add(realPath(output));
      }
      // After those it references, which its own templates can use.
      projects.delete(configFile);
      projects.set(configFile, info);
      return info;
    };

    for (const configFile of configFiles) visit(configFile);
  } finally {
    api.close();
    delete process.env[LISTING_ENV];
  }

  return [...projects.values()].filter((project) => !!project);
}

/** The first JavaScript file Marko loads with one of the templates, if any. */
function findSupportingJS(templates: string[]) {
  const entriesByDir = new Map<string, string[]>();
  for (const template of templates) {
    const dir = path.dirname(template);
    let entries = entriesByDir.get(dir);
    if (!entries) {
      entries = fs.readdirSync(dir).filter((name) => /\.[cm]?js$/.test(name));
      entriesByDir.set(dir, entries);
    }
    if (!entries.length) continue;
    const files = Project.getProjectAPI(dir).api.matchSupportingFiles(
      template,
      entries,
      ["style", "component", "component-browser"],
      "class",
    );
    for (const file of Object.values(files)) {
      if (file) return path.join(dir, file);
    }
  }
}

/** A TypeScript to build with. */
export interface TypeScript {
  /** The package's own name, which its `sync` API is imported by. */
  name: (typeof TYPESCRIPTS)[number]["name"];
  dir: string;
  /** The script that runs its compiler. */
  bin: string;
  /** Its compiler's command, for messages. */
  command: string;
}

/**
 * The packages that build templates, in order of preference: tsrs (a Rust
 * port of TypeScript 7) is installed only to build with.
 */
const TYPESCRIPTS = [
  { id: "tsrs", name: "tsrs", bin: "bin/tsrs", command: "tsrs" },
  { id: "typescript", name: "typescript", bin: "bin/tsc", command: "tsc" },
  // What TypeScript has a project that keeps `typescript` 6 install 7 as.
  {
    id: "@typescript/native",
    name: "typescript",
    bin: "bin/tsc",
    command: "tsc",
  },
] as const;

/** What a project in `fromDir` installs as `id`. */
function readPackage(id: string, fromDir: string) {
  // Not by `require.resolve`, which also looks in `NODE_PATH`: pnpm runs a
  // script with every package's dependencies in it.
  for (let dir = fromDir; ; dir = path.dirname(dir)) {
    const pkgDir = path.join(dir, "node_modules", id);
    if (fs.existsSync(path.join(pkgDir, "package.json"))) {
      return readPackageDir(fs.realpathSync(pkgDir));
    }
    if (dir === path.dirname(dir)) return;
  }
}

function readPackageDir(dir: string): {
  dir: string;
  name: string;
  version: string;
} {
  const pkgFile = path.join(dir, "package.json");
  return { ...JSON.parse(fs.readFileSync(pkgFile, "utf-8")), dir };
}

/**
 * The TypeScript in `dir`, else the project's own: the first of
 * `TYPESCRIPTS` installed at a version that reads content mappers.
 */
export function resolveTypeScript(
  dir: string | undefined,
  fromDir: string,
): TypeScript | undefined {
  for (const { id, name, bin, command } of TYPESCRIPTS) {
    const pkg = dir ? readPackageDir(dir) : readPackage(id, fromDir);
    if (pkg?.name !== name || pkg.version.includes("-")) continue;
    const [major, minor] = pkg.version.split(".").map(Number);
    if (major > 7 || (major === 7 && minor >= 1)) {
      return { name, dir: pkg.dir, bin: path.join(pkg.dir, bin), command };
    }
  }
}

function resolveConfigFile(file: string) {
  return fs.statSync(file, { throwIfNoEntry: false })?.isDirectory()
    ? path.join(file, "tsconfig.json")
    : file;
}

function isOutside(dir: string, file: string) {
  const rel = path.relative(dir, file);
  return (
    rel === ".." || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel)
  );
}
