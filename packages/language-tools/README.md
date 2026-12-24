# Marko Language Tools (@marko/language-tools)

Analysis of `.marko` files for Marko's editor and build tooling, and the
[TypeScript 7 content mapper](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/)
that lets TypeScript read them.

## Type checking Marko with TypeScript

TypeScript 7.1 reads files it does not understand through content mappers
named in `tsconfig.json`. With this package as the mapper for `.marko`, `tsc`
type checks templates, `.ts` files import them with full types, and
TypeScript's language server provides hover, completion, go to definition,
references, rename and diagnostics inside them.

```sh
npm install --save-dev typescript@latest @marko/language-tools
```

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    // ...
  },
  "contentMappers": [
    { "package": "@marko/language-tools", "extensions": [".marko"] },
  ],
  "include": ["src"], // picks up .marko files in src too
}
```

Install the package in the project itself (not only as a dependency of
another tool): TypeScript resolves it from the tsconfig's directory.

Content mappers run code, so TypeScript asks for it to be allowed:

```sh
tsc --runExternalCode
```

[tsrs](https://github.com/oxc-project/tsrs) 7.1 or later also supports
content mappers. Use `tsrs --runExternalCode` to type check templates and
`tsrs --lsp --stdio` to serve them in editors.

For incremental builds the mapper watches npm, pnpm, Yarn and Bun lockfiles
and install records up to the workspace root. A readable, nonempty lockfile
lets the compiler skip scanning tag directories in versioned packages. Local edits inside
installed packages that leave the lockfile and package version unchanged can
require a forced rebuild. Without a lockfile, discovery scans those directories.

For a project using JavaScript (a `jsconfig.json`, or a `marko.json` with
`"script-lang": "js"`), templates are read as JSDoc typed JavaScript.

### CSS modules

To type `.module.css` (or `.module.scss`, `.module.less`) imports as objects of
their class and id names, list those extensions for this mapper too:

```jsonc
"contentMappers": [
  {
    "package": "@marko/language-tools",
    "extensions": [".marko", ".module.css"],
  },
]
```

A project that uses a library's declarations of its CSS modules lists the same
extensions as the library.

A dedicated CSS modules mapper, eg
[`css-modules-content-mapper`](https://github.com/remcohaszing/css-modules-content-mapper),
works as well and adds more (eg each class's CSS in hovers). A
`<style/styles>` block in a template is always typed by this package.

### `@marko/run` route types

`@marko/run` writes its route types to `.marko-run/routes.d.ts`; include it in
the tsconfig (`"include": ["src", ".marko-run/*"]`) so templates and route
handlers both see them.

### Editors

- **VS Code:** the [Marko extension](https://marketplace.visualstudio.com/items?itemName=Marko-JS.marko-vscode)
  registers `.marko` with the [TypeScript 7](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview) extension.
  Its first run turns on `"js/ts.experimental.useTsgo"` unless you had set it,
  and that and `"js/ts.contentMappers.enabled"` have to stay on. The workspace
  must be trusted.
- **Other editors:** run TypeScript's language server (`tsc --lsp --stdio`)
  for `.marko` files alongside `marko-language-server`, with the
  initialization option `{ "runExternalCode": true }`. The client must accept
  dynamic registration (TypeScript registers the `.marko` file pattern once it
  loads a project naming the mapper).

Open a folder that holds both the tsconfig and the installed mapper (eg the root
of a monorepo): TypeScript uses a project's mapper only from inside the
workspace, and otherwise checks its templates with default options.

### Publishing templates

With `declaration` on, a template's declaration is emitted as `x.d.marko.ts`,
into the `declarationDir` or `outDir` (or else beside the template). A package's template with a declaration file next
to it (`x.d.marko.ts`, or a legacy Marko syntax `x.d.marko`) is typed by the
declaration, as a `.js` file is by its `.d.ts`: one in `node_modules`, in the
project's `outDir` or `declarationDir`, or outside what its tsconfig includes.
The project's own templates are checked from their source, unless a legacy `x.d.marko` is written beside one.
[`@marko/type-check`](../type-check) builds a package this way.

## License

MIT
