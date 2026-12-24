---
type: bug
impact: med
effort: med
site: packages/language-server/src/service/script/index.ts › getTSProject
---

# Resolve a referenced project imported by its package name before it is built

The host sets `useSourceOfProjectReferenceRedirect`, but a referenced project imported through `node_modules` only resolves once its declarations are built. TypeScript answers for the missing output by patching the compiler host's `fileExists` and following symlinks with its `realpath`, while `resolveModuleNameLiterals` resolves with the language service host, which has neither. A built package is read from its `dist/*.d.ts` rather than its source for the same reason. tsserver resolves with the compiler host it is given through `setCompilerHost`; doing the same, and adding `realpath` and `directoryExists`, should match it.

Check: with `app/tsconfig.json` referencing `../lib`, `node_modules/lib` linked to `lib`, and `lib/package.json` with `"types": "dist/index.d.ts"` but no `dist`, validate an `app/src/index.marko` that imports from `"lib"`. It reports TS2307.
