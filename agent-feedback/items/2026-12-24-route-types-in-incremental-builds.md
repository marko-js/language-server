---
type: bug
impact: low
effort: med
site: packages/language-tools/src/content-mapper/transform.ts › transform
---

# Check templates again when `.marko-run/routes.d.ts` changes

A template's script names `@marko/run` by `/// <reference types="@marko/run" />`. TypeScript tracks a module's augmentations for the files that import it, not for those with a type reference, so an incremental build that finds only `routes.d.ts` changed keeps the results of every template using `Run.Context`. An `import type {} from "@marko/run"` in the header would link them, but emitted declarations might then keep an `import "@marko/run"`, which has to be ruled out for packages.

Check: build a `@marko/run` project with `tsc -b --runExternalCode`, remove a route a layout's `Run.href` call names from `routes.d.ts`, and build again: exit 0, where `--force` reports it.
