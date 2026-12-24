---
type: bug
impact: low
effort: low
site: packages/language-tools/src/extractors/script/index.ts › #writeProgram
---

# Declare `out.global` in a Tags API template of a Marko 5 project

Marko 5's compiler reads `out.global` in a Tags API template as `$global` (its interop's `out-global` migration), and rejects any other use of `out`. The extractor declares `out` for a Class API template alone, so code moved from one is reported though it runs. Declare it, with its `global` only, where the project has both APIs.

Check: in a project with Marko 5, `mtc` reports TS2304 on `// use tags` and `<b>${typeof out.global}</b>`, and should report nothing.
