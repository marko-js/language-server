---
type: bug
impact: low
effort: med
site: packages/language-tools/marko.internal.d.ts › renderDynamicTag
---

# Check a dynamic tag named by a type parameter that mixes kinds of tags

A name of a type parameter's type defers `DynamicRenderer`, so `renderDynamicTag` has an overload for a constraint of native tag names, and one for a template. A constraint of a body (`T extends Marko.Body<[{ id: number }]>`), or that mixes them (`T extends "div" | Marko.Template<{ class?: string }>`), matches neither and reports `TS2349 This expression is not callable` on a tag Marko renders. The same types without a type parameter are checked. An overload that takes any mix would need the constraint itself, which TypeScript does not give for a deferred type, so it may have to be written per union of kinds.

Check: type-check `export interface Input<T extends "div" | Marko.Template<{ class?: string }>> { as: T }` with `<${input.as} class="a"/>`; `mtc` reports TS2349 and should report nothing.
