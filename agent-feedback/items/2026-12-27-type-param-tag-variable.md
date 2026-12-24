---
type: bug
impact: low
effort: med
site: packages/language-tools/marko.internal.d.ts › returned
---

# Read a tag variable and its owner through a type parameter's constraint

`returned` reads a tag variable's type, and `change` an owner's change handler, off a conditional type, which TypeScript defers for a type parameter. So with `Input<Name extends "a" | "b"> { as: Name }`, `<${input.as}/el/>` gives an `el` that `el()` reports `TS2349 This expression is not callable` for, and with `Input<Group extends { value: number; valueChange: (value: number) => void }> { group: Group }`, `<const/{ value }=input.group/>` reports `TS2339` where `value` is assigned. Marko runs both, and the same types without a type parameter are checked. Inferring from a parameter's type (eg `rendered: () => ReturnAndScope<any, { value: Value }>`) reads the constraint, which a conditional type does not.

Check: type-check the two templates above; `mtc` reports TS2349 and TS2339 and should report nothing.
