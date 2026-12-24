---
type: bug
impact: low
effort: med
site: packages/language-tools/src/extractors/script/index.ts › contentFor
---

# Take a Tags API tag's attributes by the names a Class API template gives them

In a Marko 5 project a Class API template's attributes reach a Tags API tag renamed: `renderBody` as `content`, `item-id` as `itemId`, `on-select("choose")` as `onSelect`, spread ones too. The extractor writes them as they are in the template, and keys only a body written in the tag for the tag it is given to (`contentFor`), so a wrapper's `<child renderBody=input.renderBody/>` and `<child ...input/>`, and `<child item-id=1/>` for an `itemId`, are reported although they render. An attribute could be keyed as a written body is; a spread would need its type mapped. (Between Class API templates the names are left as written on purpose: inputs there are typed by them.)

Check: in a project with Marko 5, `components/child.marko` is `// use tags`, `export interface Input { content?: Marko.Body; itemId?: number }`, `<div><${input.content}/></div>`; `components/wrap.marko` is `// use class`, `export interface Input { renderBody?: Marko.Body }`, `<child renderBody=input.renderBody/>`, `<child ...input/>`, `<child item-id=1/>`. `mtc` reports TS2353, TS2559 and TS2353 and should report nothing.
