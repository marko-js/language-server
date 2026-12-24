---
type: bug
impact: low
effort: low
site: packages/language-server/src/ts-plugin/host.ts › patch
---

# Report a template that does not exist as missing instead of reading it as empty

The patched `getScriptSnapshot` extracts `host.readFile(fileName, "utf-8") || ""`, so a `.marko` path TypeScript asks for that is not on disk becomes a template with no input rather than a missing file, and whatever uses it goes unchecked in silence. TypeScript asks for such a path with `disableSourceOfProjectReferenceRedirect`, where a referenced project's template is replaced by its output, `<outDir>/x.marko`, which is missing until `mtc` has built that project. Return `undefined` when `readFile` does, as for any other file, so that the import is reported.

Check: with `app/tsconfig.json` setting `disableSourceOfProjectReferenceRedirect` and referencing `../lib`, validate an `app/src/index.marko` that passes `name=1` to `../../lib/src/tag.marko`, whose `Input` has `name: string`. No TS2322 is reported, and the program holds an empty `lib/dist/src/tag.marko`.
