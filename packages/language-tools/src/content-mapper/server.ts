import type { Project as CompilerProject } from "@marko/compiler/project";
import path from "path";
import type { Readable, Writable } from "stream";

import { isWithin } from "../util/is-within";
import * as Project from "../util/project";
import {
  dirsChanged,
  fingerprintProject,
  signalTemplatesChanged,
} from "./fingerprint";
import { listImports } from "./list-imports";
import type {
  CloseProjectParams,
  InitializeParams,
  InitializeResult,
  OpenProjectParams,
  OpenProjectResult,
  TransformParams,
  TransformResult,
} from "./protocol";
import type * as Transform from "./transform";

/**
 * Set by `@marko/type-check` while it lists a build's files, which needs what
 * each template may import and nothing else it generates.
 */
const LISTING_ENV = "MARKO_TYPE_CHECK_LISTING";

interface ProjectState extends Transform.TransformOptions {
  outputDirs: string[];
  compilerProject?: CompilerProject;
  identity?: string;
  projectKey?: string;
  /** The templates transformed since the project was last checked. */
  transformed: Set<string>;
  /** The tag files imported while listing (see `LISTING_ENV`). */
  listed: Set<string>;
  /** When the directories were modified, as the last check walked them. */
  dirTimes?: Map<string, number>;
}

interface Message {
  jsonrpc: "2.0";
  id?: number | string;
  method?: string;
  params?: unknown;
}

// The extractor (and Babel, which it parses with) loads on the first transform:
// TypeScript starts a mapper for every build, even one with nothing to do.
let transformer: typeof Transform | undefined;
const headerEnd = "\r\n\r\n";
const contentLengthReg = /^content-length:\s*(\d+)\s*$/im;

/**
 * @internal Process requests in order so transforms share the compiler and tag lookup.
 */
export function serve(input: Readable, output: Writable) {
  const projects = new Map<string, ProjectState>();
  // A reopen can reuse discovery without keeping closed projects alive.
  const last = new Map<string, WeakRef<ProjectState>>();
  const listing = process.env[LISTING_ENV] === "1";
  const handlers: Record<string, (params: any) => unknown> = {
    initialize(_params: InitializeParams): InitializeResult {
      return { positionEncoding: "utf-16", diagnosticSource: "marko" };
    },
    async openProject(params: OpenProjectParams): Promise<OpenProjectResult> {
      const { compilerOptions } = params;
      // TypeScript separates names by `/` on every platform.
      const configFileName =
        params.configFileName && path.normalize(params.configFileName);
      const {
        rootDir = path.dirname(configFileName),
        outDir,
        declarationDir = outDir,
      } = compilerOptions as Record<string, string | undefined>;
      const project: ProjectState = {
        configFileName,
        // Output beside its sources leaves them the project's own.
        outputDirs: [outDir, declarationDir].filter(
          (dir) => dir !== undefined && !isWithin(dir, rootDir),
        ) as string[],
        declarations: declarationDir
          ? { rootDir, dir: declarationDir }
          : undefined,
        allowJs: !!(compilerOptions.allowJs ?? compilerOptions.checkJs),
        transformed: new Set(),
        listed: new Set(),
      };
      projects.set(params.projectHandle, project);
      // TypeScript opens a project again when its config changes.
      Project.clearConfigCaches();
      if (!configFileName) {
        Project.clearCaches();
        return { configIdentity: "" };
      }

      const { identity, watchedFiles } = await fingerprint(project);
      // What a listing gives for one template depends on those before it.
      return {
        configIdentity: listing ? configFileName : identity,
        watchedFiles,
      };
    },
    async transform(params: TransformParams): Promise<TransformResult> {
      const project = projects.get(params.projectHandle);
      if (!project) {
        throw new Error(`Unknown project handle: ${params.projectHandle}`);
      }

      if (listing) {
        const { fileName, content } = params;
        try {
          const text = listImports(fileName, content, project, project.listed);
          return { text, extension: ".ts", mappings: [] };
        } catch {
          // Its own script says why, or has imports still.
        }
      }

      if (project.transformed.has(params.fileName)) {
        // TypeScript reopens a project only when a watched file changes: tags
        // that came or went are found by walking it once a directory changed.
        project.transformed.clear();
        if (!project.configFileName) await Project.revalidate();
        else if (!project.dirTimes || dirsChanged(project.dirTimes)) {
          await fingerprint(project, (project.dirTimes = new Map()));
        }
      }

      project.transformed.add(params.fileName);
      try {
        return (transformer ||= require("./transform")).transform(
          path.normalize(params.fileName),
          params.content,
          project,
        );
      } catch (err) {
        // TypeScript reports a failed transform without its reason, so it is
        // the template's own diagnostic; the stack goes to TypeScript's log.
        console.error(err);
        const reason = err instanceof Error ? err.message : String(err);
        return {
          text: "",
          extension: ".ts",
          mappings: [],
          diagnostics: [
            {
              messageText: `Marko could not type check this template: ${reason.split("\n", 1)[0]}`,
              start: 0,
              length: 0,
              code: 1,
            },
          ],
        };
      }
    },
    closeProject(params: CloseProjectParams) {
      projects.delete(params.projectHandle);
      return null;
    },
  };

  async function fingerprint(
    project: ProjectState,
    dirTimes?: Map<string, number>,
  ) {
    const { configFileName } = project;
    const previous = last.get(configFileName)?.deref();
    let reusable;
    const compiler = previous?.compilerProject;
    if (previous?.projectKey && compiler) {
      try {
        await compiler.revalidate();
        reusable = { project: compiler, projectKey: previous.projectKey };
      } catch {
        // A failed refresh must not leave the mapper using stale lookups.
      }
    }
    const result = fingerprintProject(
      configFileName,
      project.outputDirs,
      dirTimes,
      reusable,
    );
    const previousIdentity = previous?.identity;
    last.set(configFileName, new WeakRef(project));
    project.projectKey = result.projectKey;
    project.compilerProject = result.project;
    project.getProject = result.getProject;
    // Only openProject can return a new identity and watch list. A transform
    // that discovers a change must also refresh untouched sibling templates.
    if (
      project.identity !== undefined &&
      project.identity !== result.identity
    ) {
      signalTemplatesChanged(path.dirname(configFileName));
    }
    project.identity = result.identity;
    // Tag lookups and compiler config are read again once what they are read
    // from changes.
    if (previousIdentity !== result.identity) {
      Project.clearCaches();
    }
    return result;
  }

  // A transform must wait for an earlier open or revalidation in the same batch.
  let pending = Promise.resolve();
  let buffer: Buffer = Buffer.alloc(0);
  input.on("data", (chunk: Buffer) => {
    buffer = buffer.length ? Buffer.concat([buffer, chunk]) : chunk;
    // Only requests that arrive together share these: a build can add one.
    pending = pending.then(Project.clearPackageFiles);

    while (true) {
      const headerIndex = buffer.indexOf(headerEnd);
      if (headerIndex === -1) break;
      const header = buffer.toString("ascii", 0, headerIndex);
      const lengthMatch = contentLengthReg.exec(header);
      if (!lengthMatch) {
        throw new Error(`Missing Content-Length header: ${header}`);
      }

      const start = headerIndex + headerEnd.length;
      const end = start + Number(lengthMatch[1]);
      if (buffer.length < end) break;
      const body = buffer.toString("utf-8", start, end);
      buffer = buffer.subarray(end);
      const message = JSON.parse(body) as Message;
      pending = pending.then(() => handle(message));
    }
  });

  async function handle(message: Message) {
    // Notifications (eg `$/cancelRequest`) need no answer.
    if (message.id === undefined || !message.method) return;

    const handler = handlers[message.method];
    if (!handler) {
      send({
        jsonrpc: "2.0",
        id: message.id,
        error: { code: -32601, message: `Unknown method: ${message.method}` },
      });
      return;
    }

    try {
      send({
        jsonrpc: "2.0",
        id: message.id,
        result: (await handler(message.params)) ?? null,
      });
    } catch (err) {
      send({
        jsonrpc: "2.0",
        id: message.id,
        error: {
          code: -32603,
          message:
            err instanceof Error ? err.stack || err.message : String(err),
        },
      });
    }
  }

  function send(message: object) {
    const body = Buffer.from(JSON.stringify(message), "utf-8");
    output.write(`Content-Length: ${body.length}${headerEnd}`);
    output.write(body);
  }
}
