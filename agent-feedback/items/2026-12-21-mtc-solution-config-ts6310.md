---
type: bug
impact: med
effort: low
site: packages/type-check/src/run.ts › solutionHost.getParsedCommandLine
---

# Do not add Marko's types to a config that has no files of its own

`getParsedCommandLine` adds every processor's root names to each project, including a solution config of `"files": []` and `references`. That config then has inputs, so TypeScript holds its references to the rules for a project that uses them, and one with `noEmit` is reported as TS6310 `may not disable emit`. The run exits 1 though every template is correct, and `tsc -b` accepts the same layout. Leave `fileNames` alone when the parsed config has none and has references.

Check: with `tsconfig.json` as `{ "files": [], "references": [{ "path": "./tsconfig.app.json" }] }`, and `tsconfig.app.json` including one correct template with `noEmit` and `outDir` set, `mtc -p tsconfig.json` reports TS6310 and exits 1, while `mtc -p tsconfig.app.json` exits 0.
