---
type: bug
impact: low
effort: med
site: packages/language-tools/src/extractors/script/index.ts › #writeAttrs
---

# Keep signature help out of the calls around an attribute

An attribute's value sits in the arguments of generated calls (`_(input: Input<…>)`, `forOfTag(…)`), and is mapped with every feature, so signature help inside a value that is not itself a call shows the generated function. The feature cannot be dropped from the value's span, where it serves the calls the user writes.

Check: ask `tsc --lsp` for signature help inside `1` in `<my-tag value=1/>`.
