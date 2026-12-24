---
type: bug
impact: low
effort: low
site: packages/language-server/src/__tests__/index.test.ts › untypedModuleBugReg
---

# Remove the TS7016 filter when TypeScript fixes mapped imports

TypeScript 7.1.2 still reports TS7016 for typed imports of content mapped files under `node_modules`. A template using a core tag such as `@marko/runtime-tags/tags/let.d.marko` gets a hint-level TS18080 at its first character. Removing the fixture filter exposed this in 63 tests on the stable release. Track [microsoft/TypeScript#65350](https://github.com/microsoft/TypeScript/issues/65350) and drop `untypedModuleBugReg` once the fix ships.

Check: in a project naming the mapper, `import Let from "@marko/runtime-tags/tags/let.d.marko"` in a `.ts` file, then `program.getSuggestionDiagnostics(file)` from `typescript/sync` (or the editor's hints) lists TS7016 while `Let` is typed as a template.
