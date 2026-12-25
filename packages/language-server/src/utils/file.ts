import type { Lookup } from "@marko/compiler/project";
import { parse, type Parsed, Project } from "@marko/language-tools";
import path from "path";
import type { TextDocument } from "vscode-languageserver-textdocument";
import { URI } from "vscode-uri";

const files = new WeakMap<TextDocument, MarkoFile>();
const processorCaches = new WeakMap<MarkoFile, Map<unknown, unknown>>();

export interface MarkoFile {
  uri: string;
  scheme: string;
  version: number;
  lookup: Lookup;
  filename: string | undefined;
  dirname: string;
  parsed: Parsed;
  code: string;
}

export function getFSDir(doc: TextDocument): string | undefined {
  const filename = getFSPath(doc);
  return filename && path.dirname(filename);
}

export function getFSPath(doc: TextDocument): string | undefined {
  const parsed = URI.parse(doc.uri);
  return parsed.scheme === "file" ? parsed.fsPath : undefined;
}

export function getMarkoFile(doc: TextDocument): MarkoFile {
  const cached = files.get(doc);
  if (cached?.version === doc.version) {
    const lookup = Project.getTagLookup(cached.dirname);
    if (lookup === cached.lookup) return cached;
    const updated = { ...cached, lookup };
    files.set(doc, updated);
    return updated;
  }

  const { uri, version } = doc;
  const { fsPath, scheme } = URI.parse(uri);
  const filename = scheme === "file" ? fsPath : undefined;
  const dirname = filename ? path.dirname(filename) : process.cwd();
  const code = doc.getText();
  const file = {
    uri,
    scheme,
    version,
    filename,
    dirname,
    code,
    parsed: parse(code, filename),
    lookup: Project.getTagLookup(dirname),
  };
  files.set(doc, file);
  return file;
}

export function clearMarkoCacheForFile(doc: TextDocument) {
  files.delete(doc);
}

/**
 * Run some processing against a parsed document and cache the result.
 * The result follows both document edits and changes to its tag lookup.
 */
export function processDoc<T>(
  doc: TextDocument,
  process: (file: MarkoFile) => T,
): T {
  const file = getMarkoFile(doc);
  const cache = processorCaches.get(file) as Map<typeof process, T> | undefined;
  let result: T | undefined;

  if (cache) {
    result = cache.get(process);
    if (!result) {
      result = process(file);
      cache.set(process, result);
    }
  } else {
    result = process(file);
    processorCaches.set(file, new Map([[process, result]]));
  }

  return result;
}
