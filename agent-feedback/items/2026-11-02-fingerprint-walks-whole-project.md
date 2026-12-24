---
type: perf
impact: low
effort: med
site: packages/language-tools/src/content-mapper/fingerprint.ts › fingerprintProject
---

# Walk only a project's included directories for its fingerprint

`fingerprintProject` walks every directory under the tsconfig's directory except dot directories, `node_modules` and the output directories, regardless of the tsconfig's `include`/`exclude`, and it runs on every `openProject`: every `tsc -b` (even when up to date), `mtc`'s template listing, and each time the Marko language server touches the templates-changed file. That took 9 to 12ms in this repo, 88 to 111ms in marko-js/marko (23k files) and 121 to 139ms over a 27k file workspace, against 0.14s for a no-op build of a 500 template project. In an editor, the first edit of a template walks them again (about 100ms for ebayui-core's 1,900 directories), and each later one stats them all while none has changed (`dirsChanged`, about 5ms). Walking only the include roots (TypeScript sends the parsed options, and the tsconfig names `include`), or caching the walk by directory mtimes, would cut it.

Check: time `fingerprintProject(configFile, [])` from `packages/language-tools/src/content-mapper/fingerprint.ts` with a tsconfig at the root of a large repo whose `include` is one small directory.
