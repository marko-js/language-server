# Marko Language Support

Using the [Language Server Protocol](https://langserver.org/) to improve Marko's developer experience.
Server implementation can be found [here](/packages/language-server).

![image](https://user-images.githubusercontent.com/1958812/62816318-f30e9700-bad9-11e9-82ba-ff3b360eb1f7.png)

## How to use

TypeScript features in templates come from TypeScript 7's own tooling, which
reads `.marko` files through a content mapper: see
[`@marko/language-tools`](/packages/language-tools#type-checking-marko-with-typescript)
for the `tsconfig.json` setup and [`@marko/type-check`](/packages/type-check)
for building a package.

### VS Code

- install [`Marko VSCode`](https://marketplace.visualstudio.com/items?itemName=Marko-JS.marko-vscode) from the marketplace ([plugin source](packages/vscode))

### Other editors

Run `marko-language-server` for `.marko` files, and for their TypeScript
features also TypeScript's language server (`tsc --lsp --stdio`, or tsrs's
`tsrs --lsp --stdio`, initialized with `{ "runExternalCode": true }`).

### Emacs

- install [`eglot`](https://github.com/joaotavora/eglot)
- [`npm i -g @marko/language-server`](https://www.npmjs.com/package/@marko/language-server)
- add the `marko-language-server` executable to `eglot-server-programs`

### Neovim

- install [coc.nvim](https://github.com/neoclide/coc.nvim)
- [`npm i -g @marko/language-server`](https://www.npmjs.com/package/@marko/language-server)
- follow the [instructions](https://github.com/neoclide/coc.nvim/wiki/Language-servers#register-custom-language-servers) using `marko-language-server` as the executable

### IntelliJ/Webstorm

- install [LSP Support](https://plugins.jetbrains.com/plugin/10209-lsp-support) from the marketplace
- [`npm i -g @marko/language-server`](https://www.npmjs.com/package/@marko/language-server)
- [update the server definitions](https://github.com/gtache/intellij-lsp#add-a-language-server) to include the `marko-language-server` executable for the `.marko` extension

### Sublime

- run `Package Control: Install Package` from the command palette, then select [LSP](https://github.com/tomv564/LSP)
- [`npm i -g @marko/language-server`](https://www.npmjs.com/package/@marko/language-server)
- run `LSP: Enable Language Server` from the command palette and register `marko-language-server`.

## Development

The `.vscode` directory has launch configurations for working on the extension
and the server:

- Run `pnpm install` to install their dependencies.
- Open this folder in VS Code and run `Develop` from the Run and Debug view. It
  builds the extension, opens the test fixtures in a new window, and attaches
  debuggers to the client and server. `Test` debugs the extension's tests.
- Restart the debug session to load changes to the code.

## Contributing

[AGENTS.md](AGENTS.md) describes how this repository is laid out, built and tested. Add a changeset (`pnpm run change`) for anything that gets released.

## Code of Conduct

This project adheres to the eBay Code of Conduct. By participating in this project you agree to abide by its terms.

## License

Use of this source code is governed by an MIT-style license that can be found in
the LICENSE file or at https://opensource.org/licenses/MIT.

## Contributors

- Diego Berrocal (@CestDiego)
- Manthan Doshi
