---
"@marko/language-tools": minor
---

Type more of what Marko allows in a template, and report more of what it does not:

- What a dynamic tag names is checked where it may not be given: `<${input.content}(a, b)/>` with an optional `content`, `<${input.show && Child} size=1/>`. Content in such a tag may be a fallback for when it is not given, so it is not reported where the tag takes none.
- A tag that takes a type parameter's value can be given one, spread or as an argument (`<${input.item}(item)/>` or `<${input.row} ...item index=1/>` in a template with an `Input<T>`).
- A `<define>`'s arguments and attributes are checked in projects with Marko 5's types too, and its content and attribute tags go in what follows its arguments.
- A function hoisted from below, or from inside another tag, can have parameters. (Any other hoisted value is still `never`: Marko only hoists functions.)
- Assigning a variable of a pattern (`<const/{ value }=input>`) is checked against the change handler beside it (`valueChange`).
- In the Tags API an attribute's name keeps a `:` that is not a bound attribute's modifier (`xml:space`, `foo:bar`).

`// @ts-ignore` and `// @ts-expect-error` work above a tag, for its opening tag (but not for a `key` in the Class API).

TypeScript completes a tag's attributes before anything is typed (`<my-tag |/>`).
