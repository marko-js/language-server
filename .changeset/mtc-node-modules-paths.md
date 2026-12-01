---
"@marko/type-check": patch
---

Treat a template reached by a path into `node_modules` as a library's, as TypeScript treats a relative import through `node_modules`. A tag imported by its template's path rather than its package's name (the `<tag>` shorthand in a `.ts` file, a relative `../node_modules/...` import, or a tag that an older `@marko/compiler` did not name by its package) was read as a file of the project: `mtc` failed with TS6307 and TS6059, and wrote the package's template into `outDir`.
