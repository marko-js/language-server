---
type: bug
impact: med
effort: med
site: packages/vscode/src/index.ts › setupTypeScript
---

# Reload TypeScript when a reinstall brings the content mapper back

Deleting `node_modules` (as `npm ci` does) with a template open makes TypeScript 7.1.2's server move the template to its default options, without the project's config, and keep it there once the mapper's package is installed again: imports of packages stay unresolved until the tsconfig changes or TypeScript restarts. A project opened before its first install ends in the same state. The bug is TypeScript's (a trivial mapper shows it), so the full fix is a report to it. Until then the extension could watch the mapper's `package.json` and restart TypeScript when it returns.

Check: open a template through `tsc --lsp`, move `node_modules` away and back with the watched file events an editor sends, and ask for its diagnostics: they report unresolved modules until `tsconfig.json` is touched.
