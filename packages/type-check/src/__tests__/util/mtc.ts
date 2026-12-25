import path from "path";
import { format, stripVTControlCharacters } from "util";

import run, { type Options, resolveTypeScript } from "../../run";

// The compiler adds a fix guide to its errors for coding agents.
process.env.MARKO_AGENT_FIX_GUIDE = "0";

export interface Build {
  code: number;
  /** What mtc itself reported, in a stable order, with paths from `dir`. */
  messages: string[];
}

/**
 * Each TypeScript mtc builds with, and how to build a project in `dir` (or
 * run mtc in it with other arguments). Each builds every fixture to the same
 * snapshots.
 */
export const builds = ["typescript-7", "tsrs"].map((id) => {
  const ts = resolveTypeScript(
    path.dirname(require.resolve(`${id}/package.json`)),
    __dirname,
  )!;
  return {
    name: ts.name,
    ts,
    build: (dir: string, ...args: string[]) =>
      build(dir, { args, typescript: ts.dir }),
  };
});

async function build(dir: string, opts: Options): Promise<Build> {
  const messages: string[] = [];
  const { error, warn } = console;
  console.error = console.warn = (...args: unknown[]) => {
    messages.push(
      stripVTControlCharacters(format(...args))
        .replaceAll(`${dir}${path.sep}`, "")
        .replaceAll(`${path.relative(process.cwd(), dir)}${path.sep}`, "")
        .replace(/^\n+/, ""),
    );
  };
  try {
    const code = await run(opts);
    return { code, messages: messages.sort() };
  } finally {
    console.error = error;
    console.warn = warn;
  }
}
