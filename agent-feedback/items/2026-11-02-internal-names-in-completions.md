---
type: bug
impact: low
effort: med
site: packages/language-tools/src/extractors/script/index.ts › VAR_LOCAL_PREFIX
---

# Keep the script's generated names out of TypeScript's completions in every editor

TypeScript's completions inside a template list the names the extractor declares for itself (`__marko_internal_tag_1`, `__marko_internal_module_1`, `__marko_internal_hoist__x` and the like). The VS Code extension filters them with TypeScript 7's `registerLspMiddleware("textDocument/completion")`, but Zed and other editors talk to `tsc --lsp` directly and show them. It also takes the quotes off an attribute TypeScript completes as a property (`"aria-label"`), which those editors insert. A span map feature can't hide a declaration from completions. The direction is either to stop declaring these as identifiers in scope (eg hang them off one generated object, like the `Marko._` helpers), or to ask TypeScript for a way to mark generated declarations as hidden, then drop the VS Code middleware.

Check: complete at `${__|}` after a `<let/count=0>` through `tsc --lsp` (the fixture `TSServer` in `packages/language-server/src/__tests__/util/ts-server.ts`); the list includes `__marko_internal_module_1`.
