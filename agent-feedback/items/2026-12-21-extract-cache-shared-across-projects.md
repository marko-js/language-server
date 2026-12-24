---
type: bug
impact: low
effort: med
site: packages/language-server/src/service/script/index.ts › extractCache
---

# Do not share a template's extraction between projects that extract it differently

`extractCache` is keyed by file name alone, but an extraction also depends on the project: `markoRun` is set when `@marko/run` resolves from the project's directory. When an app with `@marko/run` imports a template of a library without it, the app's extraction is cached and the library's program then reads it, while `processScript` maps positions with an extraction of the library's own. The two texts have different lengths, so the library template's diagnostics land on the wrong characters. Key the cache by what changes the output (`markoRun`, the script language) as well as the file.

Check: give `app/node_modules` an `@marko/run` with types, and have `app/src/index.marko` import `../../lib/src/tag.marko`, which holds `<p>${input.nmae}</p>` and an `Input` without `nmae`, each directory with a `tsconfig.json` of its own. Validating `tag.marko` first reports TS2339 at character 11; validating `index.marko` first moves it to character 10.
