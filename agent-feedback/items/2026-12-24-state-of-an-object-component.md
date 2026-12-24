---
type: bug
impact: low
effort: med
site: packages/language-tools/marko.internal.d.ts › state
---

# Type the state of a component written as an object

With `module.exports = { onCreate() { this.state = { x: 1 }; } }` in `component.js`, `state.x` in the template is an error (`Property 'x' does not exist on type 'never'`): TypeScript infers no `state` for an object literal, `Marko.Component` declares it `unknown`, and `state` maps that to `never`. A template cannot then use the state of any such component, although the error names no mistake of the user's. `any` for a component file in JavaScript that declares none would fit what TypeScript knows.

Check: a split component as above in a project with `allowJs` and `strict`, whose template reads `${state.x}`.
