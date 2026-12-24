---
type: perf
impact: low
effort: med
site: packages/language-tools/src/content-mapper/server.ts › serve
---

# Reuse transforms across a command-line watch build's rebuilds

TypeScript's language server reuses a transform while a template's text and the project identity are unchanged, but `tsc -w` (and `tsc -b` after any edit) asks for every template again: on a 500 template project each save costs 502 transforms, about 250ms of mapper time. A memo in the mapper keyed by file name, content and identity would make that one transform. It has to stay correct where a transform reads other files, though: whether a declaration (`x.d.marko.ts`) or a component file sits beside the template is read at transform time, and only some of that is covered by the identity (see `fingerprint.ts`).

Check: count `transform` requests in a mapper wrapper while `tsc -w --runExternalCode` rebuilds after one template edit.
