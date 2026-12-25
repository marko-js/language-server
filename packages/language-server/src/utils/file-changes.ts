import type * as Compiler from "@marko/compiler/project";
import { Project } from "@marko/language-tools";
import { FileChangeType, type FileEvent } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

import { getFSDir } from "./file";

// A change to these can alter the compiler a project uses or what TypeScript
// reads, so everything kept is cleared.
const setupFileReg =
  /[\\/](?:(?:package|tsconfig(?:\.[^\\/]+)?|jsconfig|package-lock|npm-shrinkwrap)\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/;
// A Marko config changes what is kept for the directories under it.
const markoConfigReg = /[\\/](?:marko|(?:[^\\/]+\.)?marko-tag)\.json$/;

/** Applies files changed on disk to what is kept of their projects. */
export function reportFileChanges(
  changes: FileEvent[],
  installs?: ReadonlySet<string>,
) {
  const paths: string[] = [];
  let setup = false;
  let moved = false;
  for (const { uri, type } of changes) {
    const file = URI.parse(uri).fsPath;
    setup ||= setupFileReg.test(file) || !!installs?.has(file);
    moved ||= type !== FileChangeType.Changed || markoConfigReg.test(file);
    paths.push(file);
  }

  if (setup) Project.clearCaches();
  else Project.invalidate(paths, moved);
}

// Open documents can import taglibs with arbitrary names. Revisit shared
// dependency layers only when a directory gains or loses a lookup.
export function createProjectWatches() {
  let previous = new Map<string, Compiler.Lookup>();
  const apis = new WeakMap<Compiler.Project, typeof Compiler>();
  const installs = new Set<string>();
  return { installs, update };

  function update(docs: Iterable<TextDocument>) {
    const lookups = new Map<string, Compiler.Lookup>();
    let changed = false;
    for (const doc of docs) {
      const dir = getFSDir(doc);
      if (!dir || lookups.has(dir)) continue;
      try {
        const lookup = Project.getCompilerProject(dir).lookup(dir);
        lookups.set(dir, lookup);
        changed ||= lookup !== previous.get(dir);
      } catch {
        // Diagnostics report incomplete or unsupported compiler installs.
      }
    }
    if (!changed && lookups.size === previous.size) return;
    previous = lookups;
    installs.clear();
    const files = new Set<string>();
    const seen = new WeakSet<object>();
    const projects = new Set<Compiler.Project>();
    for (const [dir, lookup] of lookups) {
      const project = Project.getCompilerProject(dir);
      let api = apis.get(project);
      if (!api) {
        ({ api } = Project.getProjectAPI(dir));
        apis.set(project, api);
      }
      if (!projects.has(project)) {
        projects.add(project);
        for (const file of api.getInstallStatePaths(project.root)) {
          installs.add(file);
          files.add(file);
        }
      }
      void lookup.tags;
      api.forEachDependency(lookup.dependencies, watch, seen);
    }
    return files;

    function watch(file: string, kind: "file" | "missing" | "directory") {
      if (
        kind !== "directory" &&
        file.endsWith(".json") &&
        !markoConfigReg.test(file) &&
        !setupFileReg.test(file)
      )
        files.add(file);
    }
  }
}
