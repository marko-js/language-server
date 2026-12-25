import { Project, signalTemplatesChanged } from "@marko/language-tools";
import fs from "fs";
import path from "path";
import {
  type DidChangeWatchedFilesParams,
  FileChangeType,
} from "vscode-languageserver";
import { URI } from "vscode-uri";

/**
 * Files whose addition or removal changes the tags a template sees, or what
 * stands in for or backs a template. Any template: `marko.json` names others.
 */
const tagFileReg =
  /(?:\.marko|\.d\.marko\.ts|[/\\]marko(?:-tag)?\.json|[/\\.]component(?:-browser)?\.\w+)$/;
const tagsDirNames = new Set(["tags", "components"]);
const configFileReg = /^(?:tsconfig(?:\..+)?|jsconfig)\.json$/;

/**
 * Tell TypeScript, through the file the content mapper watches, that
 * templates came or went: it cannot see that from a template's own text.
 */
export function notifyTemplatesChanged({
  changes,
}: DidChangeWatchedFilesParams) {
  const projectDirs = new Set<string>();
  const discoveryDirs = new Set<string>();
  for (const { uri, type } of changes) {
    if (type === FileChangeType.Changed) continue;
    const { scheme, fsPath } = URI.parse(uri);
    // A directory moved or deleted with the tags in it is reported alone.
    if (
      scheme !== "file" ||
      !(tagFileReg.test(fsPath) || !path.extname(fsPath))
    ) {
      continue;
    }

    const discoveryDir = getDiscoveryDir(fsPath);
    if (discoveryDir) discoveryDirs.add(discoveryDir);
    addProjectsAbove(discoveryDir || path.dirname(fsPath), projectDirs);
  }

  // Templates discover tags in the directories above them, so a tag is seen
  // by the projects beneath where it is discovered from.
  for (const dir of discoveryDirs) addProjectsBelow(dir, dir, projectDirs);

  for (const projectDir of projectDirs) signalTemplatesChanged(projectDir);
}

/**
 * Where the templates that can discover a tag or Marko config are: the
 * directory holding it and beneath, up to the package root.
 */
function getDiscoveryDir(file: string) {
  if (/[/\\]marko\.json$/.test(file)) return path.dirname(file);
  let dir = file;
  while (dir === file || !fs.existsSync(path.join(dir, "package.json"))) {
    const parent = path.dirname(dir);
    if (
      tagsDirNames.has(path.basename(dir)) ||
      // Which can name any directory beneath it as one of tags.
      fs.existsSync(path.join(parent, "marko.json"))
    ) {
      return parent;
    }
    if (parent === dir) return;
    dir = parent;
  }
}

/**
 * The nearest project at or above a directory, and those further up that
 * read templates, since TypeScript can serve a template from either.
 */
function addProjectsAbove(dir: string, projectDirs: Set<string>) {
  let configFile = Project.findConfigFile(dir);
  if (configFile) projectDirs.add(path.dirname(configFile));
  while (configFile) {
    const configDir = path.dirname(configFile);
    const parent = path.dirname(configDir);
    configFile =
      parent === configDir ? undefined : Project.findConfigFile(parent);
    if (configFile && Project.readsTemplates(configFile)) {
      projectDirs.add(path.dirname(configFile));
    }
  }
}

/** The projects in a directory and beneath it, within its package. */
function addProjectsBelow(
  dir: string,
  discoveryDir: string,
  projectDirs: Set<string>,
) {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }

  if (
    dir !== discoveryDir &&
    entries.some((entry) => entry.name === "package.json")
  ) {
    return;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (entry.name[0] !== "." && entry.name !== "node_modules") {
        addProjectsBelow(path.join(dir, entry.name), discoveryDir, projectDirs);
      }
    } else if (configFileReg.test(entry.name)) {
      projectDirs.add(dir);
    }
  }
}
