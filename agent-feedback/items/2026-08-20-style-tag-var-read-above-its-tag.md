---
type: bug
impact: low
effort: low
site: packages/language-tools/marko.internal.d.ts › hoist
---

# Decide whether a `<style/styles>` variable can be read above its tag

`<div class=styles.field>` above `<style/styles>` reports `Property 'field' does not exist on type 'never'`, as any hoisted value that is not a function does, yet it renders: the variable compiles to an import of the style's module (`import * as styles from "…"`), so the read has no getter to go through. Marko's docs do not list it as an exception to "a hoisted read belongs in code that runs after render", and each of its CSS module fixtures has the `<style>` first, so whether Marko supports it is to be decided there first. If it does, write such a variable without `Marko._.hoist` (see `#writeProgram`); if not, Marko should report the read when it compiles.

Check: type-check `<div class=styles.field>x</div>` followed by `<style/styles>.field { color: red }</style>`; `mtc` reports TS2339, and marko 6.6.1 renders the class.
