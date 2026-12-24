---
type: bug
impact: med
effort: low
site: packages/language-server/src/service/script/index.ts › getTSProject
---

# Stop reporting TS6059 for an import from outside the config's directory

`getTSProject` sets `options.rootDir` to the directory of the nearest config, and TypeScript holds every source file of the program to it. A template that imports a `.ts` or `.marko` file from a sibling directory, or a `.marko` file of a workspace package, gets TS6059 `is not under 'rootDir'` on the import, though the program emits nothing and the config never set a `rootDir`. `TSProject.rootDir` and `getCurrentDirectory` need the directory, but the compiler option does not: keep it in a variable of its own and leave `options.rootDir` unset, checking what TypeScript then defaults it to.

Check: with `app/tsconfig.json` as `{ "include": ["src"] }` and no `references`, validate an `app/src/index.marko` that imports `../../lib/src/util` (an existing `.ts` file). It reports TS6059 on the import.
