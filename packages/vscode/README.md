# Marko VSCode

Marko tooling for VS Code, powered by [`@marko/language-server`](https://github.com/marko-js/language-server/tree/main/packages/language-server)

# TypeScript

TypeScript features inside templates come from TypeScript 7:

1. Install [TypeScript 7](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview)
   (this extension offers to). If you turned it off before, set
   `"js/ts.experimental.useTsgo": true`.
2. Name the Marko content mapper in your `tsconfig.json` (see
   [`@marko/language-tools`](https://github.com/marko-js/language-server/tree/main/packages/language-tools#type-checking-marko-with-typescript)):

   ```jsonc
   "contentMappers": [
     { "package": "@marko/language-tools", "extensions": [".marko"] }
   ]
   ```

Templates outside such a project still get TypeScript features from the mapper
bundled with this extension (it runs with `node` from your `PATH`), checked with
TypeScript's default options rather than your tsconfig's. Like the rest of
Marko's tooling, it reads a template as TypeScript when the nearest config is a
`tsconfig.json` and as JavaScript otherwise, unless `marko.json` sets
`script-lang`. The workspace must be trusted.

# Features

- [x] Go To Definition
- [x] Syntax HighLighting
- [x] Autocompletion
- [x] Tag Matching
- [x] Error reporting
- [ ] Linting
- [x] Debugging

# Demo

## Go to Definition

- Go To Tags

![goToTag](https://raw.githubusercontent.com/marko-js/language-server/main/packages/vscode/img/goToTag.gif)

- Custom Handlers

![goToAttrValue](https://raw.githubusercontent.com/marko-js/language-server/main/packages/vscode/img/goToAttrValue.gif)

# License

Use of this source code is governed by an MIT-style license that can be found in
the LICENSE file or at https://opensource.org/licenses/MIT.
