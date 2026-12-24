---
type: bug
impact: low
effort: med
site: packages/language-tools/marko.internal.d.ts › contentFor, RestAttrTagsRenderer
---

# Check a dynamic tag whose input is a type parameter and more

TypeScript defers a condition on a type parameter's type, so where a dynamic tag's type is written with one (`T & { … }`), what is read off its input by conditions stays unresolved, and correct templates are reported (TS2345). Three forms are left; a body's required `content` is read by an overload of `contentFor`:

- Rest attribute tags (`RestAttrTagsRenderer`), with either version's types.
- With Marko 5's types, the body's key of a `Marko.Template<T & { content: Marko.Body }>`.
- With Marko 5's types, the body's key of a `T` with an HTML element's input.

Check: with `export interface Input<T> { props: T; show: boolean; body: Marko.Body<[T & { option?: Marko.AttrTag<{ label: string }>; content: Marko.Body }]>; tag: Marko.Template<T & { content: Marko.Body }>; div: Marko.Body<[options?: T & Marko.HTML.Div]> }`, each of these should report nothing in a Tags API template: `<${input.body} ...input.props><if=input.show><@option label="OK"/></if></>`, `<${input.tag} ...input.props>Details</>` and `<${input.div} ...input.props>Details</>`. A wrong `label=1` should still be reported.
