---
type: bug
impact: med
effort: high
site: packages/language-tools/src/extractors/script/index.ts › ScriptExtractor
---

# Keep a broken parameter list or parenthesized expression from derailing a template's generated code

A template's generated code nests user code in list contexts: tag input objects are call arguments, and content bodies are functions inside them. When TypeScript's parser meets a token that some _enclosing_ list accepts, it aborts the inner list (`isInSomeParsingContext`). A binary operator in a parameter or binding list (`<div onClick(a, %b) {}/>`, `<for|item, %|>`, `<let/{ %x } = 1/>`) or juxtaposed tokens inside the user's own parentheses (`${(a b)}`, `data-x=(a b)`) therefore end the enclosing call early. The parser then misreads the rest of the template function, so the editor shows a TS18080 summary ("Virtual code produced by the content mapper ... has problems with no corresponding location") and `tsc` reports errors located only in virtual code. No wrapper around the copied text contains these cases. The fixes left are:

- Flatten the scaffold, so user code sits only in statement lists. Content bodies would become statement-level function declarations, and tag input would keep contextual typing through `satisfies` or a typed parameter. A minimal mapper measured zero unmapped errors for all of these cases in that layout.
- Map the generated code of each tag call to the tag's name with feature-less Atom spans, so the misread errors land on the tag. Vue's content mapper does this with "boundaries". Code after the last tag (the template's closing scaffold) would still need covering.

TypeScript 7.1 offers no way to drop or demote a syntax error in virtual code (`diagnosticDirectives` cover bind/check only), and typescript-go#4712 asks mappers to solve this through code generation.

Check: the `onClick(a, %b)` case in `packages/language-server/src/__tests__/fixtures/script/attr-syntax-error/` still lists a TS18080 in its `index.md` snapshot. The same goes for `${(count count)}` in a fixture.
