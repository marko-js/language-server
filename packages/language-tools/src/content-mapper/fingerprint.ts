import {
  getInstallStatePaths,
  type Project as CompilerProject,
} from "@marko/compiler/project";
import { createHash } from "crypto";
import fs from "fs";
import path from "path";

import { matchComponent } from "../extractors/script/util/get-component-filename";
import { isWithin } from "../util/is-within";
import * as Project from "../util/project";

const lockfiles = new Set([
  "pnpm-lock.yaml",
  "package-lock.json",
  "npm-shrinkwrap.json",
  "yarn.lock",
  "bun.lock",
  "bun.lockb",
]);
/**
 * A declaration beside a package's template stands in for it: whether
 * there is one, and a legacy one's content, count too.
 */
const declarationReg = /\.d\.marko\.ts$/;
const legacyDeclarationReg = /\.d\.marko$/;
/**
 * A file the mapper or language server touches when a template comes or goes,
 * so TypeScript reopens the project: a mapper can watch only files.
 */
export function getTemplatesChangedFile(projectDir: string) {
  return path.join(projectDir, "node_modules/.cache/marko/templates-changed");
}

export function signalTemplatesChanged(projectDir: string) {
  const file = getTemplatesChangedFile(projectDir);
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, String(Date.now()) + "\n");
  } catch {
    // Read-only projects pick up changes the next time they open.
  }
}

export interface ProjectFingerprint {
  /** Changes whenever the templates a project could discover change. */
  identity: string;
  /** Files whose changes alter the identity. */
  watchedFiles: string[];
  project?: CompilerProject;
  getProject: (dir: string) => CompilerProject;
  /** Inputs to project construction, separate from the per-directory digests. */
  projectKey?: string;
}

/**
 * Everything a template's script depends on besides its text (tags around
 * it, component files, declarations, the config), as the mapper's identity.
 */
export function fingerprintProject(
  configFileName: string,
  outputDirs: string[],
  dirTimes?: Map<string, number>,
  previous?: Pick<ProjectFingerprint, "project" | "projectKey">,
): ProjectFingerprint {
  const rootDir = path.dirname(configFileName);
  const hash = createHash("sha1");
  const watchedFiles = new Set<string>();
  const isOutput = (dir: string) =>
    outputDirs.some((outputDir) => isWithin(outputDir, dir));
  const hashName = (file: string) =>
    hash.update(path.relative(rootDir, file)).update("\0");
  const addFile = (file: string, includePath = true) => {
    watchedFiles.add(file);
    if (includePath) hashName(file);
    let content;
    try {
      content = fs.readFileSync(file);
      hash.update(content);
    } catch {
      // Missing.
    }
    hash.update("\0");
    return content;
  };

  hash.update(path.basename(configFileName)).update("\0");
  const { included, excluded } = Project.getProjectFiles(configFileName);
  for (const files of [included, excluded]) {
    files.forEach(hashName);
    hash.update("\0");
  }
  // Each pattern up to its first wildcard.
  const includedPaths = included.map((file) => {
    const wildcard = file.search(/[*?]/);
    return wildcard === -1
      ? file
      : file.slice(0, file.lastIndexOf(path.sep, wildcard));
  });

  // Installed package paths can differ across machines. Count the versions
  // and lockfiles in the portable identity, and just watch the local paths.
  function addInstall(dir: string) {
    const install = getInstallStatePaths(dir);
    let locked = false;
    let readable = true;
    for (const file of install) {
      if (watchedFiles.has(file)) continue;
      watchedFiles.add(file);
      if (!lockfiles.has(path.basename(file)) || !fs.existsSync(file)) continue;
      locked = true;
      if (!addFile(file)?.length) readable = false;
    }
    addFile(path.join(dir, "package.json"));
    for (const file of [
      Project.resolveInstalled(
        dir,
        Project.getRuntimePackage(dir) + "/package.json",
      ),
      Project.resolveCompilerFile(dir, "package.json"),
    ]) {
      if (file && !addFile(file, false)?.length) readable = false;
    }
    return locked && readable ? install : undefined;
  }

  // Reuse discovery only for a locked install. Machine-local install stamps
  // belong to that decision, not to the portable identity TypeScript persists.
  let projectKey: string | undefined;
  const install = addInstall(rootDir);
  if (install) {
    const key = hash.copy();
    for (const file of install) {
      if (lockfiles.has(path.basename(file))) continue;
      const stat = fs.statSync(file, { throwIfNoEntry: false, bigint: true });
      if (stat)
        key
          .update(file)
          .update(
            `\0${stat.ino}:${stat.size}:${stat.mtimeNs}:${stat.ctimeNs}\0`,
          );
    }
    projectKey = key.digest("hex");
  }

  const seen = new WeakSet<object>();
  const watch = (file: string, kind: "file" | "missing" | "directory") => {
    if (kind !== "directory") watchedFiles.add(file);
    if (!dirTimes || kind === "file") return;
    // A template can be read again without openProject. A missing tags
    // directory outside the walk shows up as a change to its parent.
    const dir = kind === "missing" ? path.dirname(file) : file;
    if (!dirTimes.has(dir)) {
      const stat = fs.statSync(dir, { throwIfNoEntry: false });
      if (stat) dirTimes.set(dir, stat.mtimeMs);
    }
  };

  const scopes = new Map<string, CompilerProject | Error>();
  function open(dir: string, walked = true) {
    if (dir !== rootDir) addInstall(dir);
    // The closest script-lang setting can be above the tree we walk.
    const scriptConfig = Project.findScriptConfig(dir);
    if (scriptConfig && (path.dirname(scriptConfig) !== dir || !walked))
      addFile(scriptConfig);
    try {
      const { api, translator } = Project.getProjectAPI(dir);
      const project =
        dir === rootDir &&
        projectKey &&
        previous?.projectKey === projectKey &&
        previous.project instanceof api.Project &&
        previous.project.root === dir
          ? previous.project
          : new api.Project({
              root: dir,
              translator,
              immutablePackages: dir === rootDir && !!projectKey,
            });
      scopes.set(dir, project);
      return { project, api, runtime: Project.getRuntimePackage(dir) };
    } catch (error) {
      // Keep the install watches alive. TypeScript can display the reason on
      // each affected template, but drops it if openProject itself fails.
      scopes.set(
        dir,
        error instanceof Error ? error : new Error(String(error)),
      );
      hash.update("invalid install\0");
    }
  }
  type Scope = ReturnType<typeof open>;
  const templates = new Set<string>();
  function discover(dir: string, scope: Scope) {
    if (!scope) return;
    const lookup = scope.project.lookup(dir);
    hashName(dir);
    hash.update(String(lookup.digest)).update("\0");
    // The walk does not reach the declarations of a linked package's tags.
    for (const { template } of lookup.tags) {
      if (!template || templates.has(template)) continue;
      templates.add(template);
      if (
        !isWithin(rootDir, template) &&
        !Project.nodeModulesReg.test(template)
      ) {
        const declaration = `${template.slice(0, -".marko".length)}.d.marko.ts`;
        if (fs.existsSync(declaration)) hashName(declaration);
      }
    }
    scope.api.forEachDependency(lookup.dependencies, watch, seen);
  }

  const root = open(rootDir);
  const visited = new Set<string>();
  const walk = (dir: string, scope: Scope, start = false) => {
    if (visited.has(dir)) return;
    visited.add(dir);
    if (dirTimes) {
      // Before reading it, so that a change in between is seen again later.
      const stat = fs.statSync(dir, { throwIfNoEntry: false });
      if (!stat) return;
      dirTimes.set(dir, stat.mtimeMs);
    }

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const nested =
      dir !== rootDir &&
      entries.some(
        ({ name }) =>
          (name === "node_modules" && Project.hasMarkoInstall(dir)) ||
          (name === "package.json" &&
            scope &&
            scope.runtime !== Project.getRuntimePackage(dir)),
      );
    if (nested && !start) scope = open(dir);
    if (
      start ||
      nested ||
      entries.some((entry) =>
        scope?.project.discoveryNames.includes(entry.name),
      )
    )
      discover(dir, scope);

    let components: string[] | undefined;
    for (const entry of entries) {
      if (entry.isDirectory()) continue;
      const { name } = entry;
      // script-lang affects extraction even when the file defines no tags.
      if (name === "marko.json" || legacyDeclarationReg.test(name))
        addFile(path.join(dir, name));
      else if (declarationReg.test(name)) hashName(path.join(dir, name));
      else if (name.includes("component")) (components ??= []).push(name);
    }
    if (components) {
      for (const { name } of entries) {
        if (!name.endsWith(".marko")) continue;
        const file = matchComponent(name, components);
        if (file) hashName(path.join(dir, file));
      }
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || entry.name[0] === ".") continue;
      if (entry.name === "node_modules") continue;
      const subDir = path.join(dir, entry.name);
      if (isOutput(subDir)) continue;
      walk(subDir, scope);
    }
  };

  walk(rootDir, root, true);
  // A config can include source trees outside its directory, or ones in it
  // that the walk leaves out (a hidden or linked directory).
  for (const included of includedPaths) {
    if (visited.has(included) || isOutput(included)) continue;
    const stat = fs.statSync(included, { throwIfNoEntry: false });
    if (stat?.isDirectory()) {
      if (isWithin(rootDir, included)) walk(included, root);
      else walk(included, open(included), true);
    } else if (stat && included.endsWith(".marko")) {
      const dir = path.dirname(included);
      if (visited.has(dir) || scopes.has(dir)) continue;
      discover(dir, isWithin(rootDir, dir) ? root : open(dir, false));
    }
  }

  // Watched but not hashed: the walk sees what changed.
  watchedFiles.add(getTemplatesChangedFile(rootDir));
  return {
    identity: hash.digest("hex"),
    watchedFiles: [...watchedFiles],
    project: root?.project,
    getProject: projectFor(scopes),
    projectKey,
  };
}

/**
 * Whether a directory a fingerprint walked has had entries added, removed or
 * renamed since (or is gone): a stat per directory, not a walk.
 */
export function dirsChanged(dirTimes: Map<string, number>) {
  for (const [dir, time] of dirTimes) {
    if (fs.statSync(dir, { throwIfNoEntry: false })?.mtimeMs !== time) {
      return true;
    }
  }

  return false;
}

// A transform selects the closest scope. All of that template's tag
// lookups stay on its project, including tags from other packages.
function projectFor(scopes: Map<string, CompilerProject | Error>) {
  return (dir: string) => {
    for (let cur = dir; ;) {
      const scope = scopes.get(cur);
      if (scope instanceof Error) throw scope;
      if (scope) return scope;
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
    return Project.getCompilerProject(dir);
  };
}
