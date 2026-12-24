---
type: bug
impact: low
effort: low
site: packages/language-server/src/service/style/index.ts › doRename
---

# Keep a rename of a global class from the local one of its name

In a `<style/styles>` with both `:global(.a)` and `.a`, renaming the class from the global selector also renames the local one, since the CSS service matches selectors by name. Uses of `styles.a` stay as they were, and break. The edits (and references, and highlights) could leave out the ranges of `getStyleModuleSelectors`. Version 3 did the same.

Check: rename from `:global(.a)` in `rename.test.ts`, and compare the resulting text.
