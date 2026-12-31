# Change Log

## 4.0.1

### Patch Changes

- [#685](https://github.com/marko-js/language-server/pull/685) [`4f58c95`](https://github.com/marko-js/language-server/commit/4f58c95c0bb18e3a187b0f803051ac9569217a69) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix a `Cannot read properties of undefined (reading 'range')` error in VS Code, and a missing outline, while a tag is not closed yet.

## 4.0.0

### Major Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - TypeScript features in templates come from the TypeScript 7 extension with `js/ts.experimental.useTsgo` enabled. Where it is not installed, Marko offers to install it. Marko registers `.marko` with it, so a project naming the `@marko/language-tools` content mapper in its tsconfig is found when a template opens, and contributes a bundled mapper (with Marko's types) for templates outside such a project. The TypeScript server plugin is removed; a project listing `@marko/ts-plugin` in its tsconfig's `compilerOptions.plugins` should name the content mapper in `contentMappers` instead.

  Open VSX stays on version 3 for now, since the TypeScript 7 extension is not published there.

### Minor Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Completing an attribute whose name is not an identifier (eg `aria-label`) inserts it without TypeScript's quotes.

## 3.5.0

### Minor Changes

- [#665](https://github.com/marko-js/language-server/pull/665) [`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A template's declaration is now the one TypeScript emits for its script, which `mtc` writes as `x.d.marko.ts` (where it wrote a Marko syntax `x.d.marko`). It names only Marko's public types, as one written by hand would, so it is typed by whatever tools and runtime read it: `Marko.Template<Input, Return>`, or for a generic template `Marko.TemplateOf<<T>(input: Input<T>) => Return>`, its signature (which Marko's types declare as of `marko` 5.41 and 6.5, so a generic template is typed with at least those), from which a tag infers its type arguments. A generic template's own methods (`render`, `mount`, …) take its input for its type parameters' constraints, so a caller with a given input asserts it as a template of that input: `const numbers = List as Marko.Template<Input<number>>;`. A tag of a template is checked against the template's input alone, so its errors name that input, and Marko 5's directives (`key`, `no-update`, …), which a Class API template checks apart, are no longer offered among its attributes; a Tags API template has none, so they are attributes passed to its input. A legacy `x.d.marko` written by hand beside a template still stands in for it, and ships as it is written. A template no longer exports `"~api"`, the API it is written in: `@marko/run` reads that from a Class API template's `Component`.

  A template's code is checked as the function the template's value is typed from: `input` is its parameter (its hover reads `(parameter) input: Input`) and `this` is the module's `undefined`, so reading a property of `this` reports that it is possibly undefined.

  `Processors`' `printTypes`, the print context's `printer`, `typeChecker`, `sourceFile` and `formatSettings`, and the `INTERNAL_API_VAR` and `INTERNAL_API_EXPORT_NAME` exports are removed from `@marko/language-tools`: the declaration is TypeScript's own.

### Patch Changes

- [#664](https://github.com/marko-js/language-server/pull/664) [`8dd3cec`](https://github.com/marko-js/language-server/commit/8dd3ceca3ffbbef98800577f8d3fb05b96776afc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A project's own template is typed from its source, whatever `x.d.marko.ts` sits beside it, as a `.ts` file is with a `.d.ts` beside it. The declaration types the template for other projects (eg in a package). A legacy `x.d.marko` still stands in for a template wherever it is.

## 3.4.0

### Minor Changes

- [#655](https://github.com/marko-js/language-server/pull/655) [`a6bfe6f`](https://github.com/marko-js/language-server/commit/a6bfe6ffb1d1788f836c456b32ed682237d5f9ad) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A template with a `x.d.marko.ts` beside it is typed by that declaration in the editor and in `mtc`, as a `.js` file is by its `.d.ts`, and as TypeScript itself reads one for an import of `x.marko`. A legacy Marko syntax `x.d.marko` is read as before, where there is no `x.d.marko.ts`. `@marko/language-tools` adds `getTemplateDeclaration`, which finds a template's declaration as they do.

## 3.3.2

### Patch Changes

- [#642](https://github.com/marko-js/language-server/pull/642) [`4f2c7a0`](https://github.com/marko-js/language-server/commit/4f2c7a0becf07cabc8eb5353936a0df6a0ad8fcb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Highlight like htmljs-parser 5.21: a spaced non-null `!` ends an attribute value (`a=x ! b`), a value continues past leading comments (`x=/* note */ 1`), `<!--->` is a whole comment, and a `/` after a keyword like `typeof` starts a regular expression.

## 3.3.1

### Patch Changes

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refresh the tags templates see when a tags directory (or a tag's directory in it) is moved or deleted as a whole, and when a tsconfig a project extends (eg `tsconfig.base.json`) changes. The VS Code extension also watches `.cjs` files, which its list named as a second `.cts`.

## 3.3.0

### Minor Changes

- [#621](https://github.com/marko-js/language-server/pull/621) [`ff493a0`](https://github.com/marko-js/language-server/commit/ff493a028838496832f9c995c9931d0f46417cac) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Show a template's doc comment wherever the template is used. A template that declares its `Input` names its template `Input` as well, so the comment above `Input` documents both: hovering the template imported by name (`import FancyButton from "./fancy-button.marko"`, `<FancyButton>`, `<${FancyButton}>`), or the name of a tag it defines (however the tag is found), shows the comment.

### Patch Changes

- [#629](https://github.com/marko-js/language-server/pull/629) [`34cec3a`](https://github.com/marko-js/language-server/commit/34cec3a631ccc1636e7b0970d08000c18ceb09d3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Show a core tag's doc comment when its name is hovered (eg `<id>`, `<await>`, or the deprecated `<effect>`), now that Marko documents each core tag above the `Input` of its types, as a template is documented. Hovering a tag whose template or types TypeScript cannot find (eg a core tag where Marko is not installed) no longer shows `any`.

- [#631](https://github.com/marko-js/language-server/pull/631) [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Check accessibility with jsdom 31, which reads CSS with its own engine instead of css-tree: the extension's server bundle is 1.3 MB smaller. jsdom 31 declares Node `^22.22.2 || ^24.15.0 || >=26`; the extension still runs on the Node 22.22.1 of VS Code 1.116.

- [#631](https://github.com/marko-js/language-server/pull/631) [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update to `vscode-languageserver` 11 and `vscode-languageclient` 11. An incremental edit that joins a `\r` and a `\n` across its boundary no longer leaves a CRLF document's positions off by a line until it is reopened. The extension now sends documents open at startup to the server in order, and restarting the server no longer races the closing connection.

- [#631](https://github.com/marko-js/language-server/pull/631) [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bundle the `marko` 5.40.1 types, which a project without Marko installed is checked with: `role` accepts every current ARIA role and role fallback lists, and `<link as>` and `<meta http-equiv>` accept their valid values.

- [#629](https://github.com/marko-js/language-server/pull/629) [`34cec3a`](https://github.com/marko-js/language-server/commit/34cec3a631ccc1636e7b0970d08000c18ceb09d3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Build against `@marko/compiler` 5.43 and `marko` 5.40, whose taglib discovery reads only what is used. A project without Marko installed is read with them, and the bundled Marko types read a template's input and return types from `Marko.Template` alone. A tag whose `marko.json` entry or `marko-tag.json` fails to load is reported on the tags that use it.

- [#631](https://github.com/marko-js/language-server/pull/631) [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read the comments in `marko.json` with the comment stripper Marko's compiler uses, instead of `@luxass/strip-json-comments`, which these packages no longer depend on. It accepts what the compiler accepts: a `/*` left unclosed at the end of the file now leaves `script-lang` unread, as the compiler fails to read that file, and a comment holding whitespace JSON does not allow (eg a non-breaking space) no longer does.

- [#630](https://github.com/marko-js/language-server/pull/630) [`42f3dc1`](https://github.com/marko-js/language-server/commit/42f3dc14259f8de4bb510052193f119fb4405a21) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Show a notification again once three others of its kind have been shown since: it was only ever shown once a session.

- [#631](https://github.com/marko-js/language-server/pull/631) [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Format with Prettier 3.10, so the scripts in a template are printed as it prints them: eg a union type after `as` or `=` that fits on the next line stays on it instead of being broken onto lines that start with `|`, and a JSDoc comment before an immediately invoked function moves inside its parentheses.

- [#630](https://github.com/marko-js/language-server/pull/630) [`42f3dc1`](https://github.com/marko-js/language-server/commit/42f3dc14259f8de4bb510052193f119fb4405a21) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Format with a prettier or editorconfig config as it is on disk: one created, edited or deleted since the server started was ignored until it restarted, as prettier keeps the configs it loads. The server now has clients watch `.prettierrc*`, `prettier.config.*`, `.editorconfig` and `package.yaml` along with `package.json`, and forgets prettier's configs when one changes. A JS or TS config's edits still need a restart, since Node keeps the module prettier imported.

- [#630](https://github.com/marko-js/language-server/pull/630) [`42f3dc1`](https://github.com/marko-js/language-server/commit/42f3dc14259f8de4bb510052193f119fb4405a21) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Format with the project's prettier config in VS Code when it is a `.prettierrc` without an extension, a `.prettierrc.yaml`/`.yml` or a `package.yaml` key: the extension's bundle left out the YAML parser prettier reads them with, so they were ignored and the defaults used. A prettier config that cannot be loaded is now reported in a warning rather than silently formatted without.

- [#616](https://github.com/marko-js/language-server/pull/616) [`ab15839`](https://github.com/marko-js/language-server/commit/ab1583931e2bb5f9961a644af3b6accd38a9883a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Run the bundles in strict mode as intended: the `import.meta.url` banner sat above esbuild's `"use strict"` directive, so it no longer counted.

## 3.2.1

### Patch Changes

- [#612](https://github.com/marko-js/language-server/pull/612) [`0e40de9`](https://github.com/marko-js/language-server/commit/0e40de929420db5281bfaf84587703ea485bf762) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Highlight concise lines the way the parser now reads them: a line starting with `;` is empty (only comments may follow it), one starting with `[` is an attribute group after an empty tag name, and one starting with `-` and a word character (eg `-if`) is a tag whose name starts with `-`.

- [#608](https://github.com/marko-js/language-server/pull/608) [`232857c`](https://github.com/marko-js/language-server/commit/232857c933cd60f74e104049129a5aebace41119) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Highlight attribute values the way the parser now reads them: a `!` directly after an operand (`x!`, `f()!`, `x!!`, `"s"!`) is a non-null assertion that ends the value, `void` in a tag variable's type no longer runs on into the next attribute, and `delete x` stays one value.

- [#603](https://github.com/marko-js/language-server/pull/603) [`e4cd501`](https://github.com/marko-js/language-server/commit/e4cd501e22f380345917fbfb233791124a44eec2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Keep formatting Marko files when the project's prettier config lists `plugins`, which replaced the Marko plugin so "Format Document" failed with `Couldn't resolve parser "marko"` and code-action fixes were left unformatted. The config's plugins are now resolved from the config file and loaded beside the Marko plugin, and one that cannot be loaded is skipped rather than failing the format.

- [#601](https://github.com/marko-js/language-server/pull/601) [`2eb4dee`](https://github.com/marko-js/language-server/commit/2eb4deeb7f2a47bac574df531f6da0dd6ff1e21f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update prettier-plugin-marko to 4.1.1, so formatting a template whose code does not parse yet keeps the `async` on shorthand methods and the `$` on scriptlets, and no longer lets a trailing line comment in an attribute value swallow the rest of the tag.

- [#604](https://github.com/marko-js/language-server/pull/604) [`dec73df`](https://github.com/marko-js/language-server/commit/dec73df3752d261df8f50433c7257779de6f6fa6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update prettier-plugin-marko to 4.1.3, so formatting keeps the comments inside an open tag, which it deleted before, and no longer doubles the backslashes in text. A line comment that ends a tag var is moved into a block comment, since it would otherwise swallow the rest of the tag.

## 3.2.0

### Minor Changes

- [#588](https://github.com/marko-js/language-server/pull/588) [`9b627df`](https://github.com/marko-js/language-server/commit/9b627df21b63f9aeecd04780b9336ac3b734fa17) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support the `async` shorthand method modifier, eg `<button async onClick() { await save() }>`, so its body type-checks as an async function.

### Patch Changes

- [#590](https://github.com/marko-js/language-server/pull/590) [`52fe463`](https://github.com/marko-js/language-server/commit/52fe463be3bf2beb31bc61ae754a4b5a427c2ebc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update prettier-plugin-marko to 4.1, so formatting keeps the `async` keyword on shorthand methods.

## 3.1.8

### Patch Changes

- [#584](https://github.com/marko-js/language-server/pull/584) [`4e2cedc`](https://github.com/marko-js/language-server/commit/4e2cedc587c45f1991dc42ef1d886540665a0684) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop leaking the internal `"~api"` export into generated `.d.marko` files.

## 3.1.7

### Patch Changes

- [#577](https://github.com/marko-js/language-server/pull/577) [`23c88e8`](https://github.com/marko-js/language-server/commit/23c88e878dcae24d13cacf4793a8b63be4bdab0c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update `@marko/compiler` to 5.41.7 and `marko` to 5.39.27.

## 3.1.6

### Patch Changes

- [#575](https://github.com/marko-js/language-server/pull/575) [`c42fed4`](https://github.com/marko-js/language-server/commit/c42fed47194b731f769ac19a5346e6c4128c0940) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Load the shipped `marko.internal.d.ts` from the installed `@marko/language-tools` rather than resolving it from the project being checked, so `mtc` no longer fails with "Could not resolve marko type files." in pnpm projects where `@marko/language-tools` is only a transitive dependency.

## 3.1.5

### Patch Changes

- [#544](https://github.com/marko-js/language-server/pull/544) [`3dde8ac`](https://github.com/marko-js/language-server/commit/3dde8ac90b9fde5de7879206744e10a485a89a3f) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Stop auto-closing the `|` pair. It's a tag-params delimiter, but it more often shows up as an operator (eg a TS union `x: A | B` in tag params), where auto-closing inserted a stray `|`. Bracket matching and wrapping a selection in `|` are unaffected.

- [#566](https://github.com/marko-js/language-server/pull/566) [`e193905`](https://github.com/marko-js/language-server/commit/e1939050cc5ba6a4a77014c91fa7bc1194458938) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update `@marko/compiler`, `marko`, and `prettier-plugin-marko` to their latest releases.

## 3.1.4

### Patch Changes

- [#547](https://github.com/marko-js/language-server/pull/547) [`58e58ef`](https://github.com/marko-js/language-server/commit/58e58ef96578334c2251812933cab8f674031bb2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade `htmljs-parser` to `^5.12.1`, which fixes a parse error where a `<`/`>` comparison inside a `static`/`server`/`client` function with a return-type annotation was treated as a generic bracket, swallowing the rest of the template (e.g. breaking "Show Extracted Script Output").

## 3.1.3

### Patch Changes

- [#541](https://github.com/marko-js/language-server/pull/541) [`6d688b7`](https://github.com/marko-js/language-server/commit/6d688b7860d36f80a69a343843f4c8892689ac80) Thanks [@vwong](https://github.com/vwong)! - Fix `getComponentName` leaving a trailing `]` in the generated identifier when a component file has a bracketed variant suffix (e.g. `my-button[variant].marko`). The stray `]` produced invalid TypeScript (`const MyButtonVariant] = new …`) which caused TS1005/TS1134/TS1389 parse errors.

## 3.1.2

### Patch Changes

- [#539](https://github.com/marko-js/language-server/pull/539) [`68fea3b`](https://github.com/marko-js/language-server/commit/68fea3bc99e0a3958db33d1073bf664d055090fa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add "Show Compiled DOM/HTML Output" debug commands to view the JavaScript a Marko template compiles to for the `dom` or `html` target (always esm).

## 3.1.1

### Patch Changes

- [#536](https://github.com/marko-js/language-server/pull/536) [`8ee8644`](https://github.com/marko-js/language-server/commit/8ee8644a9f9b397d3daf430bd773eb2f4f65c44a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add a "Marko: Restart Marko and TS Servers" command, and list the built-in "TypeScript: Reload Project" command in the Command Palette for `.marko` files.

## 3.1.0

### Minor Changes

- [#527](https://github.com/marko-js/language-server/pull/527) [`e72de5b`](https://github.com/marko-js/language-server/commit/e72de5ba7b6d5478bf6bf62c9400fe2f9c06cbe3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add CSS module support (`*.module.css`, `*.module.scss`, `*.module.less`).

  Importing a CSS module from a `.marko` file now produces a virtual TypeScript module typed from the stylesheet's class and id selectors. This enables completion, hover, go-to-definition, find-references and rename for the imported class/id names, and surfaces type errors for names that do not exist. `@marko/type-check` (`mtc`) checks the same usage and emits the conventional `foo.module.css.d.ts` declaration. In editors, Marko only resolves `*.module.css` imports for `.marko` files — imports in plain `.ts`/`.tsx` files fall through to normal TypeScript resolution (which picks up that emitted declaration, or whatever CSS-modules setup you already use), so Marko never hijacks resolution for non-Marko files.

  Marko's embedded CSS module blocks (`<style/styles>`, including `<style.scss/styles>` etc.) are typed the same way: the tag variable becomes an object of the block's class/id names instead of an `HTMLStyleElement`, so `styles.foo` is type-checked and its references/renames stay in sync with the selectors in the `<style>` block.

## 3.0.6

### Patch Changes

- [`8570e73`](https://github.com/marko-js/language-server/commit/8570e73b357851c2c6ddf66c251249a60db3933e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 3.0.5

### Patch Changes

- [`0753651`](https://github.com/marko-js/language-server/commit/0753651af3c06b79eb4b28e4bea4162e93108513) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade language tools.

## 3.0.4

### Patch Changes

- [#509](https://github.com/marko-js/language-server/pull/509) [`6b399d0`](https://github.com/marko-js/language-server/commit/6b399d0dccba6cea7c390ef47e35c04d52f6bf1b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bump vscode version.

## 3.0.3

### Patch Changes

- [#507](https://github.com/marko-js/language-server/pull/507) [`3401932`](https://github.com/marko-js/language-server/commit/3401932f256c3e564e1249316a067b4600f709cc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Detect the `Input` type when it is imported into the module scope (eg `import { Input } from "..."` or `import type { Input } from "..."`) instead of only an inline `interface`/`type` declaration.

## 3.0.2

### Patch Changes

- [#500](https://github.com/marko-js/language-server/pull/500) [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix several smaller Windows path handling issues: auto import completion details no longer show absolute paths, go to definition for tags declared in a `marko.json` now jumps to the tag's entry, and tags discovered from npm packages show their package documentation again. Also fix taglib cache invalidation not firing for `marko.json` changes (only `marko-tag.json`) and a stateful regex that could flip the default script language between projects.

- [#500](https://github.com/marko-js/language-server/pull/500) [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix incorrect diagnostic and mapping positions on Windows. File paths are now canonicalized to native separators before script extraction so the generated code (which embeds relative import paths for custom tags) is identical regardless of how the file name was spelled, and extracted snapshot caches now use canonicalized keys so cache eviction works when TypeScript and the file system disagree on path separators.

## 3.0.1

### Patch Changes

- [#495](https://github.com/marko-js/language-server/pull/495) [`5e05dff`](https://github.com/marko-js/language-server/commit/5e05dffdf0d521cf456b7ba27598c98dc6575185) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer intersection for dynamic tag input types to improve type checking performance.

## 3.0.0

### Major Changes

- [#480](https://github.com/marko-js/language-server/pull/480) [`9b1bc18`](https://github.com/marko-js/language-server/commit/9b1bc18f9f29927f5e503f75d539a40b504b5a9a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade to typescript 6.

## 2.0.36

### Patch Changes

- [#474](https://github.com/marko-js/language-server/pull/474) [`f988d10`](https://github.com/marko-js/language-server/commit/f988d10b6940ca8b85c2b535d71f258d9d5a4609) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve dynamic attribute tag typings.

- [#472](https://github.com/marko-js/language-server/pull/472) [`df74e9c`](https://github.com/marko-js/language-server/commit/df74e9c6d9abb7407311e33717191243667585a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor language tooling around script parsing and scope tracking to allow for caching.

## 2.0.35

### Patch Changes

- [#468](https://github.com/marko-js/language-server/pull/468) [`2572019`](https://github.com/marko-js/language-server/commit/2572019c8a89c606a4504cd5a43dbdf02fe6995a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support bound attribute modifier syntax.

## 2.0.34

### Patch Changes

- [#465](https://github.com/marko-js/language-server/pull/465) [`d3aa173`](https://github.com/marko-js/language-server/commit/d3aa1733f4fa4263efc822efc1d0b611041893da) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Bound values with types

## 2.0.33

### Patch Changes

- [#462](https://github.com/marko-js/language-server/pull/462) [`957bef1`](https://github.com/marko-js/language-server/commit/957bef1429cf710cc857dcd3b573285f5480bee2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Optimize prettier build

## 2.0.32

### Patch Changes

- [#460](https://github.com/marko-js/language-server/pull/460) [`0072196`](https://github.com/marko-js/language-server/commit/0072196d58e1fc414212c9f719547d039adc1fae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade marko, remove babel references.

## 2.0.31

### Patch Changes

- [#458](https://github.com/marko-js/language-server/pull/458) [`c5d7722`](https://github.com/marko-js/language-server/commit/c5d77221bd4b2bd7de40b3fa6bf358e134f45642) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Type narrowing fix for attribute tags

## 2.0.30

### Patch Changes

- [#456](https://github.com/marko-js/language-server/pull/456) [`0750620`](https://github.com/marko-js/language-server/commit/0750620d26299d6e765aea3bb9d2838d3c2a6bda) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with outputting unnecessary const for native tag codegen.

## 2.0.29

### Patch Changes

- [#454](https://github.com/marko-js/language-server/pull/454) [`8a76656`](https://github.com/marko-js/language-server/commit/8a766561410e88f472f981aae162218ffd26dae2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align reading own tag variables within body content with the Marko 6 runtime. (Fixes a regression with recursive define tag types).

## 2.0.28

### Patch Changes

- [#452](https://github.com/marko-js/language-server/pull/452) [`14a5679`](https://github.com/marko-js/language-server/commit/14a5679365cff2918eb6828c567dcea562261e51) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure render level errors map back to tag names.

## 2.0.27

### Patch Changes

- [#450](https://github.com/marko-js/language-server/pull/450) [`1a79f9b`](https://github.com/marko-js/language-server/commit/1a79f9b6b7d28bc1942ac6e4b5dd674615380f06) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix some syntax highlighting edge cases around tag name boundaries.

## 2.0.26

### Patch Changes

- [#448](https://github.com/marko-js/language-server/pull/448) [`d90cea6`](https://github.com/marko-js/language-server/commit/d90cea6f268ad5af7e8157b2c83e6a73910e7650) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix define tag tag var hoisting and other type issues.

## 2.0.25

### Patch Changes

- [`a857d7f`](https://github.com/marko-js/language-server/commit/a857d7fe5a4e98e14e5ee23004364480c2a1a24f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix attr tag typing when tag has any type.

## 2.0.24

### Patch Changes

- [#444](https://github.com/marko-js/language-server/pull/444) [`2337baa`](https://github.com/marko-js/language-server/commit/2337baa2d1e15e3c85e9f07025c746d6d4f16a73) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attr tag types.

## 2.0.23

### Patch Changes

- [#442](https://github.com/marko-js/language-server/pull/442) [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Hoist types from control flow now do not cause the return type of the hoist to be undefined.

- [#442](https://github.com/marko-js/language-server/pull/442) [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align hoist types to match latest Marko 6.

## 2.0.22

### Patch Changes

- [#439](https://github.com/marko-js/language-server/pull/439) [`7ac4f33`](https://github.com/marko-js/language-server/commit/7ac4f3326d57a783b88ecd2230b08d17380d648f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with identifier bound attributes in a nested scope.

## 2.0.21

### Patch Changes

- [#437](https://github.com/marko-js/language-server/pull/437) [`de8c189`](https://github.com/marko-js/language-server/commit/de8c189f75e1a8b3f9b271872730b56061890a8d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tag var mutation codegen to be separate from scope handling which fixes an issue where some tags change handlers were not being output.

- [#437](https://github.com/marko-js/language-server/pull/437) [`91da58b`](https://github.com/marko-js/language-server/commit/91da58b17cbe0ce95dc169985060be2153c5cab4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Optimize native tag var codegen.

## 2.0.20

### Patch Changes

- [#435](https://github.com/marko-js/language-server/pull/435) [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using Marko.Out as a type unless class api.

- [#435](https://github.com/marko-js/language-server/pull/435) [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve scope hoisting types.

- [#435](https://github.com/marko-js/language-server/pull/435) [`26be418`](https://github.com/marko-js/language-server/commit/26be418cf6775ed17e3cf6166416f66c1b514ed2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ignore change handler param types when defined as non function.

## 2.0.19

### Patch Changes

- [#433](https://github.com/marko-js/language-server/pull/433) [`9ba6f1c`](https://github.com/marko-js/language-server/commit/9ba6f1cc0baed5a27489e4927ee0c4a1ae4bf8e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align hoisted tag variable types with marko 6 runtime.

## 2.0.18

### Patch Changes

- [#431](https://github.com/marko-js/language-server/pull/431) [`b47d633`](https://github.com/marko-js/language-server/commit/b47d63314b8e627cd9bebed459e00a94c93a9327) Thanks [@LuLaValva](https://github.com/LuLaValva)! - pnpm support when @marko/compiler is a transitive dependency

## 2.0.17

### Patch Changes

- [#428](https://github.com/marko-js/language-server/pull/428) [`62fa7dd`](https://github.com/marko-js/language-server/commit/62fa7dde1be962c54bcf20e71ae5f77f724ab277) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix syntax highlighting grammar for empty closing tags when used in shiki.

## 2.0.16

### Patch Changes

- [#425](https://github.com/marko-js/language-server/pull/425) [`6c4cbda`](https://github.com/marko-js/language-server/commit/6c4cbda7d170f7f9880c8be4ec22062ad6c85ac8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tags api interop support.

## 2.0.15

### Patch Changes

- [#423](https://github.com/marko-js/language-server/pull/423) [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Relax restrictions on rendering unknown templates.

- [#423](https://github.com/marko-js/language-server/pull/423) [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Only type check script tag body when in tags api.

## 2.0.14

### Patch Changes

- [#421](https://github.com/marko-js/language-server/pull/421) [`f201739`](https://github.com/marko-js/language-server/commit/f201739f703c8c3f314d6a2cdf3f1f1aa4471866) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with generics applied to external component files.

## 2.0.13

### Patch Changes

- [#418](https://github.com/marko-js/language-server/pull/418) [`67ae86c`](https://github.com/marko-js/language-server/commit/67ae86c463c23c79752ca839bd6dd93ff7884844) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure component file imports are always normalized.

## 2.0.12

### Patch Changes

- [#413](https://github.com/marko-js/language-server/pull/413) [`1936e3c`](https://github.com/marko-js/language-server/commit/1936e3c1fe3c36fc8c1069a0cbb3a6744b60406b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure component.js file types are always a Marko.Component.

## 2.0.11

### Patch Changes

- [#411](https://github.com/marko-js/language-server/pull/411) [`c0357a1`](https://github.com/marko-js/language-server/commit/c0357a1b22a6f7a70e6603699af82ff6139b94ba) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with d.marko generation for jsdoc Marko files with an external component file.

## 2.0.10

### Patch Changes

- [#410](https://github.com/marko-js/language-server/pull/410) [`d46a5ee`](https://github.com/marko-js/language-server/commit/d46a5eeb831b0a05aed662291c145615f7e93790) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issues with types after a bound attribute.

- [#407](https://github.com/marko-js/language-server/pull/407) [`9f4ffe6`](https://github.com/marko-js/language-server/commit/9f4ffe6b04df6c3451a85c16b9ae8af9a4a0a2c7) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Add until attribute to for

## 2.0.9

### Patch Changes

- [#405](https://github.com/marko-js/language-server/pull/405) [`2e4c2d6`](https://github.com/marko-js/language-server/commit/2e4c2d6f4c4da7919bdb66c6702df5d4809b3279) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow falsy values for <return> tag

## 2.0.8

### Patch Changes

- [#400](https://github.com/marko-js/language-server/pull/400) [`41346af`](https://github.com/marko-js/language-server/commit/41346af504380f2b0ccf60939eef42b5b99fdf58) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix close tag syntax highlighting with dashes.

- [#400](https://github.com/marko-js/language-server/pull/400) [`41346af`](https://github.com/marko-js/language-server/commit/41346af504380f2b0ccf60939eef42b5b99fdf58) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

## 2.0.7

### Patch Changes

- [#398](https://github.com/marko-js/language-server/pull/398) [`70bb404`](https://github.com/marko-js/language-server/commit/70bb404acd0d5578543d7a4f96d585b5a372d6f2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix if tag scope hoisting.

## 2.0.6

### Patch Changes

- [#395](https://github.com/marko-js/language-server/pull/395) [`5650739`](https://github.com/marko-js/language-server/commit/56507393b51303b4fab44bc58b4243bf206a4c54) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve scope hoisting types.

- [#395](https://github.com/marko-js/language-server/pull/395) [`a2dcef2`](https://github.com/marko-js/language-server/commit/a2dcef201731e62c0e6ef9ce4c0c4d2134590b1b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid applying component class generics in generated tags api types.

## 2.0.5

### Patch Changes

- [#392](https://github.com/marko-js/language-server/pull/392) [`ca1a4b5`](https://github.com/marko-js/language-server/commit/ca1a4b54177d257340c7a453651589ac0df07d1a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve syntax highlighting, support more regexp engines.

- [#392](https://github.com/marko-js/language-server/pull/392) [`ca1a4b5`](https://github.com/marko-js/language-server/commit/ca1a4b54177d257340c7a453651589ac0df07d1a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

## 2.0.4

### Patch Changes

- [#391](https://github.com/marko-js/language-server/pull/391) [`4a09275`](https://github.com/marko-js/language-server/commit/4a0927539002d0f8abe4b07b201ec0b9f9408920) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix multi level scope hoisting types.

## 2.0.3

### Patch Changes

- [#380](https://github.com/marko-js/language-server/pull/380) [`f3abd99`](https://github.com/marko-js/language-server/commit/f3abd992e17d005881b2cb6ff676582a3be3b854) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where overwritten native tags were not getting the correct types.

## 2.0.2

### Patch Changes

- [#378](https://github.com/marko-js/language-server/pull/378) [`ef455c3`](https://github.com/marko-js/language-server/commit/ef455c3b1da6d2dbd1a315d5721cf166038ec758) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix return api overloads for tags api components.

## 2.0.1

### Patch Changes

- [#376](https://github.com/marko-js/language-server/pull/376) [`01c4053`](https://github.com/marko-js/language-server/commit/01c40539c1a86540736bf7bd33a051a56affe7fe) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bump package dependencies.

## 2.0.0

### Major Changes

- [#374](https://github.com/marko-js/language-server/pull/374) [`ab7e60f`](https://github.com/marko-js/language-server/commit/ab7e60facddd1fc598e6f0dea3888ed0693605f6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve import tag shorthand regexp false positives.

### Patch Changes

- [#374](https://github.com/marko-js/language-server/pull/374) [`ab7e60f`](https://github.com/marko-js/language-server/commit/ab7e60facddd1fc598e6f0dea3888ed0693605f6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix syntax highlighting of nested closing bracketed section in concise mode.

## 1.5.29

### Patch Changes

- [#372](https://github.com/marko-js/language-server/pull/372) [`bb1206e`](https://github.com/marko-js/language-server/commit/bb1206e8fa0ea1e3986fc4fecfe12999ee0fd92f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support resolving tag import shorthands in typescript files.

## 1.5.28

### Patch Changes

- [#370](https://github.com/marko-js/language-server/pull/370) [`985e4f1`](https://github.com/marko-js/language-server/commit/985e4f13c1bd17ab4beea4bb4146801004769d4d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve typings for tag parameters.

## 1.5.27

### Patch Changes

- [#367](https://github.com/marko-js/language-server/pull/367) [`889f266`](https://github.com/marko-js/language-server/commit/889f266c46def40bcb72769c4217e6b511d68ebb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix broken syntax highlighting when concise mode text content has empty newlines.

## 1.5.26

### Patch Changes

- [#365](https://github.com/marko-js/language-server/pull/365) [`1fc5558`](https://github.com/marko-js/language-server/commit/1fc555848bbed07ca8c15967cbedd7433cca547b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update caches to be based on translator resolved path instead of compiler path.

## 1.5.25

### Patch Changes

- [#363](https://github.com/marko-js/language-server/pull/363) [`68fb674`](https://github.com/marko-js/language-server/commit/68fb674a50df815432606b697a7f1621f56631e1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade app dependencies.

## 1.5.24

### Patch Changes

- [#361](https://github.com/marko-js/language-server/pull/361) [`9b54683`](https://github.com/marko-js/language-server/commit/9b546832e7fcc44fc68fff1fb658a790403ab7f9) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type stub issue

## 1.5.23

### Patch Changes

- [#359](https://github.com/marko-js/language-server/pull/359) [`31106f0`](https://github.com/marko-js/language-server/commit/31106f055243697697763b06bd26700da04e1924) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure empty tag name types default to "div".

## 1.5.22

### Patch Changes

- [#357](https://github.com/marko-js/language-server/pull/357) [`9e243c1`](https://github.com/marko-js/language-server/commit/9e243c1c6013e65b0ee1776ac6c38dae1059b191) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix TS for `<for of>` loops

## 1.5.21

### Patch Changes

- [#355](https://github.com/marko-js/language-server/pull/355) [`90dcf36`](https://github.com/marko-js/language-server/commit/90dcf363a4dabbffca1c23d02a997cb06096b685) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer javascript style comments in completions.

## 1.5.20

### Patch Changes

- [#351](https://github.com/marko-js/language-server/pull/351) [`aa8d9d5`](https://github.com/marko-js/language-server/commit/aa8d9d5ae7b9bfb36741d53ad1ecf9179fa6aa8a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix HTML comments that contain `*/`

- [#353](https://github.com/marko-js/language-server/pull/353) [`4e3d8b8`](https://github.com/marko-js/language-server/commit/4e3d8b84e2f0461c6b3706aa265b6552b51848c5) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix semicolon bug

## 1.5.19

### Patch Changes

- [#349](https://github.com/marko-js/language-server/pull/349) [`4ec0467`](https://github.com/marko-js/language-server/commit/4ec0467ab39b7ea8309535860149194ded45ed68) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix tag vars in unreachable bodies

## 1.5.18

### Patch Changes

- [#346](https://github.com/marko-js/language-server/pull/346) [`71b049b`](https://github.com/marko-js/language-server/commit/71b049b5ab573aab953b58799fcbcbe3babbde6a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - A11y liter: remove false positives for empty-heading rule

- [#348](https://github.com/marko-js/language-server/pull/348) [`70494a1`](https://github.com/marko-js/language-server/commit/70494a14fbcb61c69e8ba740718d6c70000c1b61) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix setters to tag vars in parent scopes in presence of tag params

## 1.5.17

### Patch Changes

- [#344](https://github.com/marko-js/language-server/pull/344) [`ed43a8d`](https://github.com/marko-js/language-server/commit/ed43a8d40cdac6c9e8f5511e7daf74d480c190fb) Thanks [@rturnq](https://github.com/rturnq)! - Ignore types for non-Marko templates to remove errors for missing types

## 1.5.16

### Patch Changes

- [#342](https://github.com/marko-js/language-server/pull/342) [`263a8f5`](https://github.com/marko-js/language-server/commit/263a8f56fa1d2ae169a6aa8760308c508bd27d2e) Thanks [@rturnq](https://github.com/rturnq)! - Reduce recursion in complex input types to prevent excessive depth errors

## 1.5.15

### Patch Changes

- [#340](https://github.com/marko-js/language-server/pull/340) [`4607c2d`](https://github.com/marko-js/language-server/commit/4607c2d476bf756a8b7d6f128d9ffffb1673e5d8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where tag var mutations at multiple levels were causing higher levels to be non writable.

## 1.5.14

### Patch Changes

- [#338](https://github.com/marko-js/language-server/pull/338) [`7226d59`](https://github.com/marko-js/language-server/commit/7226d5922e4c61e367e9e1fad2625fb836170a75) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid outputting `component` related code when targeting tags api.

## 1.5.13

### Patch Changes

- [#336](https://github.com/marko-js/language-server/pull/336) [`a4954b6`](https://github.com/marko-js/language-server/commit/a4954b67084889e8eaf3841aa504237bf6e70036) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type narrowing for attr tags, reducing need for `as const`

## 1.5.12

### Patch Changes

- [#334](https://github.com/marko-js/language-server/pull/334) [`b87f4b2`](https://github.com/marko-js/language-server/commit/b87f4b2970c02c1e84cdc0d688eca4fcb3523e96) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix some flawed boolean logic

## 1.5.11

### Patch Changes

- [#332](https://github.com/marko-js/language-server/pull/332) [`f21cfe4`](https://github.com/marko-js/language-server/commit/f21cfe40011b6d706d3890546d69d75a4f927545) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix TypeScript for nested attribute tags in for-of loops

## 1.5.10

### Patch Changes

- [#330](https://github.com/marko-js/language-server/pull/330) [`808a3b5`](https://github.com/marko-js/language-server/commit/808a3b5b4b6c02926066465e348cab0ec18d5798) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve fallback for dynamic tag.

## 1.5.9

### Patch Changes

- [#328](https://github.com/marko-js/language-server/pull/328) [`091726b`](https://github.com/marko-js/language-server/commit/091726b9f6347e5c27284c12ecdfcf6e319f3f13) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attribute tag type generation and completions.

## 1.5.8

### Patch Changes

- [#326](https://github.com/marko-js/language-server/pull/326) [`b65c79b`](https://github.com/marko-js/language-server/commit/b65c79bd5afb960129a00d1455048d51a5d9800a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix type issue in the internal language tool types.

## 1.5.7

### Patch Changes

- [#324](https://github.com/marko-js/language-server/pull/324) [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve body content processing for tags api.

- [#324](https://github.com/marko-js/language-server/pull/324) [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve repeated attribute tag processing.

## 1.5.6

### Patch Changes

- [#322](https://github.com/marko-js/language-server/pull/322) [`c99ca6c`](https://github.com/marko-js/language-server/commit/c99ca6c448da7ed5adbe260752856efd53fb4353) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve `<for>` tag codegen and types.

## 1.5.5

### Patch Changes

- [#320](https://github.com/marko-js/language-server/pull/320) [`b806534`](https://github.com/marko-js/language-server/commit/b806534db87002674dcf56141876b0953e52b350) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade all deps.

## 1.5.4

### Patch Changes

- [#318](https://github.com/marko-js/language-server/pull/318) [`712cf2c`](https://github.com/marko-js/language-server/commit/712cf2c3d1244fd726f100eba9a82ec7159dd392) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade prettier-plugin-marko to fix script tag printing.

## 1.5.3

### Patch Changes

- [#316](https://github.com/marko-js/language-server/pull/316) [`11f8953`](https://github.com/marko-js/language-server/commit/11f89532b330e31621cbbc6fe5bda11e0128788d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Allow await inside script tags.

## 1.5.2

### Patch Changes

- [#314](https://github.com/marko-js/language-server/pull/314) [`a839384`](https://github.com/marko-js/language-server/commit/a8393841d60a29341e3c2854378246e653c1749f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure script tags are only processed as javascript when they contain no other attributes or placeholders in the body content.

## 1.5.1

### Patch Changes

- [#311](https://github.com/marko-js/language-server/pull/311) [`7019798`](https://github.com/marko-js/language-server/commit/701979852ae652bb4afc0aff62dc46638d795606) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix catastrophic backtracking in some regexps.

## 1.5.0

### Minor Changes

- [#309](https://github.com/marko-js/language-server/pull/309) [`6f91eec`](https://github.com/marko-js/language-server/commit/6f91eec8bde53e62f833faf56ad31db84b4d8288) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Include script tag contents in script output.

### Patch Changes

- [#309](https://github.com/marko-js/language-server/pull/309) [`d51d086`](https://github.com/marko-js/language-server/commit/d51d086bc8b69219016546e913c1dd1aff02f0a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add highlighting for html-script and html-style tags.

## 1.4.9

### Patch Changes

- [#307](https://github.com/marko-js/language-server/pull/307) [`38b62ec`](https://github.com/marko-js/language-server/commit/38b62ecfd5d3b444772194e8dbeae216f1c617f2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update core tag names to align with Marko 6.

## 1.4.8

### Patch Changes

- [#305](https://github.com/marko-js/language-server/pull/305) [`2414702`](https://github.com/marko-js/language-server/commit/241470257cead224f48ab7e2b533c858de3dccc1) Thanks [@LuLaValva](https://github.com/LuLaValva)! - `client` and `server` statements, `satisfies` keyword, explicit type annotations on `let`

## 1.4.7

### Patch Changes

- [#304](https://github.com/marko-js/language-server/pull/304) [`f3ca04a`](https://github.com/marko-js/language-server/commit/f3ca04a36216a5484bb972acb1b19f3cc54ca367) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update deps.

- [#302](https://github.com/marko-js/language-server/pull/302) [`6d2ceb9`](https://github.com/marko-js/language-server/commit/6d2ceb9a4ad3b8e8c8e4b401b16bbbf8ae3e8d15) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Remove false positive for aria-prohibited-attr rule

## 1.4.6

### Patch Changes

- [#295](https://github.com/marko-js/language-server/pull/295) [`b6c4578`](https://github.com/marko-js/language-server/commit/b6c45780de08cee5d18115aa892e2e40b069d4f0) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Improve type inference for repeated attr tags

## 1.4.5

### Patch Changes

- [#292](https://github.com/marko-js/language-server/pull/292) [`f46beb1`](https://github.com/marko-js/language-server/commit/f46beb15c36450a8e7f7b61edfc3db6738c6bc32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 1.4.4

### Patch Changes

- [#290](https://github.com/marko-js/language-server/pull/290) [`9c5ad9b`](https://github.com/marko-js/language-server/commit/9c5ad9b9dd7e6944079f98e8e6ec804b00a8dd3d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

## 1.4.3

### Patch Changes

- [#288](https://github.com/marko-js/language-server/pull/288) [`bfbdd4b`](https://github.com/marko-js/language-server/commit/bfbdd4b18c28ce77ec62f51a6646f6fc42c613c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps

## 1.4.2

### Patch Changes

- [#286](https://github.com/marko-js/language-server/pull/286) [`f585449`](https://github.com/marko-js/language-server/commit/f585449654947fe82fb0a56cc4e8a443589e574c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Revert change to renderBody codegen which caused a regression with the `<await>` tag.

## 1.4.1

### Patch Changes

- [#284](https://github.com/marko-js/language-server/pull/284) [`f2f3c2c`](https://github.com/marko-js/language-server/commit/f2f3c2cb03d07052e78315ad3a0c43fa33a1828e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type errors with nested conditional change

## 1.4.0

### Minor Changes

- [#281](https://github.com/marko-js/language-server/pull/281) [`aff5f68`](https://github.com/marko-js/language-server/commit/aff5f68db713660665149e266b6d19ac9d658d84) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align attribute tag type generation with new types from Marko core.

### Patch Changes

- [#277](https://github.com/marko-js/language-server/pull/277) [`2f0f701`](https://github.com/marko-js/language-server/commit/2f0f70142b6abd6a6f58991babf578dc7c621a99) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow type narrowing when attr tags are in for loops

- [#279](https://github.com/marko-js/language-server/pull/279) [`2ad9437`](https://github.com/marko-js/language-server/commit/2ad943706818e3a02229b478544c67a38c54f922) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps, fix issues related to recent typescript changes.

- [#279](https://github.com/marko-js/language-server/pull/279) [`aefe17d`](https://github.com/marko-js/language-server/commit/aefe17de52172078bfe611a4b6c065a1530a822e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update local variable tag name interpolation to align with Marko 6 and only support PascalCase identifiers.

- [#280](https://github.com/marko-js/language-server/pull/280) [`abbb30a`](https://github.com/marko-js/language-server/commit/abbb30ae2343aa46e8c9d10040e9082ad4b32cea) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align tag arguments type generation with Marko 6.

## 1.3.1

### Patch Changes

- [#273](https://github.com/marko-js/language-server/pull/273) [`6f1932f`](https://github.com/marko-js/language-server/commit/6f1932f438dc80efc607c3e258ff2ba9c3f696f7) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Ignore modifiers in html extractor

## 1.3.0

### Minor Changes

- [#264](https://github.com/marko-js/language-server/pull/264) [`44cddf7`](https://github.com/marko-js/language-server/commit/44cddf78022568e74c9f4794278de804c925f93e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow formatting with forced mode

### Patch Changes

- [#266](https://github.com/marko-js/language-server/pull/266) [`7dfe34c`](https://github.com/marko-js/language-server/commit/7dfe34c155aa739d2b14bbcb5f3e965ef3100866) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix rootDir

## 1.2.3

### Patch Changes

- [#262](https://github.com/marko-js/language-server/pull/262) [`521a0da`](https://github.com/marko-js/language-server/commit/521a0da14c4dddec61ab324972b6764a60714b9e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with typescript output when using static attr tags, dynamic attr tags and a renderBody all together.

## 1.2.2

### Patch Changes

- [#258](https://github.com/marko-js/language-server/pull/258) [`b7c4fe8`](https://github.com/marko-js/language-server/commit/b7c4fe8e0cbc4c38788073c36681a4038f3f0afe) Thanks [@LuLaValva](https://github.com/LuLaValva)! - prevent $signal from being declared but never read

## 1.2.1

### Patch Changes

- [#255](https://github.com/marko-js/language-server/pull/255) [`7580d1d`](https://github.com/marko-js/language-server/commit/7580d1d7ffde619ba33f9bfd295c0e67e295d9c3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update dependencies.

## 1.2.0

### Minor Changes

- [#253](https://github.com/marko-js/language-server/pull/253) [`5313aae`](https://github.com/marko-js/language-server/commit/5313aaefe6f7bf977724235e65c32af7821f0911) Thanks [@svallory](https://github.com/svallory)! - Add syntax highlighting for Marko code blocks in Markdown and MDX files

## 1.1.18

### Patch Changes

- [#251](https://github.com/marko-js/language-server/pull/251) [`26e6d44`](https://github.com/marko-js/language-server/commit/26e6d44806c7fdee98a4c2a83eac35a94654189b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid loading babel config files when validating documents.

- [#251](https://github.com/marko-js/language-server/pull/251) [`1a614e7`](https://github.com/marko-js/language-server/commit/1a614e7ed24006010087ad02ce92c88fb5414f43) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update dependencies

- [#251](https://github.com/marko-js/language-server/pull/251) [`36a769c`](https://github.com/marko-js/language-server/commit/36a769cbf8c81caa7a22cce9b22b5688c9a0950a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Only inject component method completions for event handler attributes. Fixes issue with `no-update-if` directive.

## 1.1.17

### Patch Changes

- [#248](https://github.com/marko-js/language-server/pull/248) [`64478f6`](https://github.com/marko-js/language-server/commit/64478f68cbf216a8eb27153bf2f8eab61a61dfc2) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix regex for component filenames

## 1.1.16

### Patch Changes

- [#244](https://github.com/marko-js/language-server/pull/244) [`8132732`](https://github.com/marko-js/language-server/commit/813273297542cf1bcedb7a003fa8848a350ffea3) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix types for imported d.marko files

- [#243](https://github.com/marko-js/language-server/pull/243) [`6ea5808`](https://github.com/marko-js/language-server/commit/6ea580828a7b3b88bdc2b0500fa70d8c893e185b) Thanks [@LuLaValva](https://github.com/LuLaValva)! - remove false positive from axe

## 1.1.15

### Patch Changes

- [#237](https://github.com/marko-js/language-server/pull/237) [`a59b23d`](https://github.com/marko-js/language-server/commit/a59b23da89ce721dad3d1529d4894362861f7698) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where mtc was striping `Input` type if it was an empty interface with an extends clause.

- [#237](https://github.com/marko-js/language-server/pull/237) [`b0f43ce`](https://github.com/marko-js/language-server/commit/b0f43ce0a2bda2b80f98ef55d2d3346f12b9f960) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Correctly resolve ts errors related to Symbol.iterator in the template.

## 1.1.14

### Patch Changes

- [#235](https://github.com/marko-js/language-server/pull/235) [`4524d4c`](https://github.com/marko-js/language-server/commit/4524d4cb3ce2882c14913dd8e4847de1c013543c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Surface errors from default export at the top of the Marko file.

## 1.1.13

### Patch Changes

- [#233](https://github.com/marko-js/language-server/pull/233) [`05bff91`](https://github.com/marko-js/language-server/commit/05bff9172afea4a3beedd6440a6c8532ef03591b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with extracted script code debug command.

## 1.1.12

### Patch Changes

- [#229](https://github.com/marko-js/language-server/pull/229) [`6c7e1a9`](https://github.com/marko-js/language-server/commit/6c7e1a97d3177411d7a4145d634da999c50748bd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add `by` attribute types for `<for>` tag.

## 1.1.11

### Patch Changes

- [#226](https://github.com/marko-js/language-server/pull/226) [`bca7c20`](https://github.com/marko-js/language-server/commit/bca7c20c7b3f17ff5e93049e762bc7d215a12f23) Thanks [@LuLaValva](https://github.com/LuLaValva)! - add new rule filter to a11y linter

## 1.1.10

### Patch Changes

- [#224](https://github.com/marko-js/language-server/pull/224) [`a60e2f9`](https://github.com/marko-js/language-server/commit/a60e2f9297f63730235cc84b8f592156141f0801) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade package dependencies

## 1.1.9

### Patch Changes

- [#219](https://github.com/marko-js/language-server/pull/219) [`301bdf4`](https://github.com/marko-js/language-server/commit/301bdf420bf636250b3213ec6bbcd912ad9a338c) Thanks [@LuLaValva](https://github.com/LuLaValva)! - fix in attribute tags within if statements

## 1.1.8

### Patch Changes

- [#212](https://github.com/marko-js/language-server/pull/212) [`5fbd91d`](https://github.com/marko-js/language-server/commit/5fbd91de84d331c945de4dd4dcd931c9769ff788) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When considering if a Marko file should be parsed as typescript, it will now default to typescript for any file containing `tsconfig`. Previously this would exclusively match `tsconfig.json` which would fail with files like `tsconfig.build.json`.

- [#214](https://github.com/marko-js/language-server/pull/214) [`97787c2`](https://github.com/marko-js/language-server/commit/97787c2be4d136e335664b0aa9252916125c6f63) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 1.1.7

### Patch Changes

- [#209](https://github.com/marko-js/language-server/pull/209) [`dbcee5a`](https://github.com/marko-js/language-server/commit/dbcee5a387bcb58cad93624ec7f3982b27fc093a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#209](https://github.com/marko-js/language-server/pull/209) [`374392e`](https://github.com/marko-js/language-server/commit/374392e78f82671c065426726ff420e90ddf6148) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where directory names instead of file names were being passed to `createRequire` causing some lookups to be one directory too high and missing resolving installed modules.

- [#209](https://github.com/marko-js/language-server/pull/209) [`5b371ff`](https://github.com/marko-js/language-server/commit/5b371ffa26cf691bbb8dbda77319ef9d6cfca9cb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where default compiler config was not being set properly.

## 1.1.6

### Patch Changes

- [#207](https://github.com/marko-js/language-server/pull/207) [`db71899`](https://github.com/marko-js/language-server/commit/db71899ba0f82dc5f2bbc6033cb0942e0143b09e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with untitled files causing errors in the language server.

## 1.1.5

### Patch Changes

- [#204](https://github.com/marko-js/language-server/pull/204) [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fallback to loading compiler relative to the Marko runtime if not hoisted.

- [#204](https://github.com/marko-js/language-server/pull/204) [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When no default compiler registered, avoid swallowing original error when unable to load compiler.

## 1.1.4

### Patch Changes

- [#200](https://github.com/marko-js/language-server/pull/200) [`e05c6f6`](https://github.com/marko-js/language-server/commit/e05c6f622730160e05581552df6e5bf4bb64ce57) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with default compiler not being found.

- [#200](https://github.com/marko-js/language-server/pull/200) [`7903aa0`](https://github.com/marko-js/language-server/commit/7903aa09acbedddee3f9177cd54ec05b79edc75e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure consistent ordering of results returned from merged language server plugins. Previously response order was determined by the order in which individual plugins (css, typescript, marko and html) responded asynchronously, now it is always in a preset order.

## 1.1.3

### Patch Changes

- [#197](https://github.com/marko-js/language-server/pull/197) [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Lazily load the default compiler and translator.

- [#197](https://github.com/marko-js/language-server/pull/197) [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Move @marko/compiler to a peerDependency of @marko/type-check to avoid conflicts.

## 1.1.2

### Patch Changes

- [#195](https://github.com/marko-js/language-server/pull/195) [`7a07f85`](https://github.com/marko-js/language-server/commit/7a07f8585e4a0c6e0464aa375f5e4e53138b51a6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - VSCode has a regression which causes all intelisense to break after a completion with a multi choice snippet is provided. The language server currently uses that to provide completions for attributes defined with an `enum` value. To resolve this issue, enum completions are simplified to not provide the choice based completion until this is resolved in vscode or another workaround is found.

## 1.1.1

### Patch Changes

- [#191](https://github.com/marko-js/language-server/pull/191) [`026f4ed`](https://github.com/marko-js/language-server/commit/026f4edf5448e324594ece33a03c0d8d184dda2e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with jsdom not being bundled for the vscode plugin.

## 1.1.0

### Minor Changes

- [#189](https://github.com/marko-js/language-server/pull/189) [`e7f82cc`](https://github.com/marko-js/language-server/commit/e7f82ccbb9d91b2327809dad4343cee1ab01d62d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add accessibility linting for Marko templates.

### Patch Changes

- [#189](https://github.com/marko-js/language-server/pull/189) [`e7f82cc`](https://github.com/marko-js/language-server/commit/e7f82ccbb9d91b2327809dad4343cee1ab01d62d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where opening new documents were not triggering validations to run until a file was changed.

## 1.0.23

### Patch Changes

- [#186](https://github.com/marko-js/language-server/pull/186) [`5992e17`](https://github.com/marko-js/language-server/commit/5992e174e64d7106b73a51c878745b84293b3588) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where @marko/type-check was emitting files within node_modules.

## 1.0.22

### Patch Changes

- [#183](https://github.com/marko-js/language-server/pull/183) [`f2c791a`](https://github.com/marko-js/language-server/commit/f2c791af24690ec8d6d7155c6a6d7ed6b6b373e7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix importing a commonjs component file with JSDOC type generation.

## 1.0.21

### Patch Changes

- [#181](https://github.com/marko-js/language-server/pull/181) [`15cf245`](https://github.com/marko-js/language-server/commit/15cf245555148a07a20ccd3f08a855cc41364260) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where Marko files within node_modules without an explicit `marko.json` were not being loaded. Internally this switches to a new api that should not be tripped up by either export maps and / or a missing `marko.json` when trying to resolve Marko files.

## 1.0.20

### Patch Changes

- [#179](https://github.com/marko-js/language-server/pull/179) [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - The format command should now propely output export statements which can be parsed by the Marko parser.

- [#179](https://github.com/marko-js/language-server/pull/179) [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Downgrade the strip-json-comments module to match the version used by Marko. The latest version does not work in commonjs environments.

## 1.0.19

### Patch Changes

- [#176](https://github.com/marko-js/language-server/pull/176) [`1ce128e`](https://github.com/marko-js/language-server/commit/1ce128e0009ee3385f83f3dfe975eb8dd40be13c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where tags exposed from modules with "export maps" were not being discovered if their package.json file was not exported. (This now instead resolves relative to the marko.json file which should be listed in the export map).

## 1.0.18

### Patch Changes

- [#173](https://github.com/marko-js/language-server/pull/173) [`fc90d03`](https://github.com/marko-js/language-server/commit/fc90d03519bc27f99624eb030533002cd5b03b72) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Surface new diagnostic information from Marko compiler. Also properly surfaces diagnostic from AggregateErrors thrown in the compiler.

## 1.0.17

### Patch Changes

- [#171](https://github.com/marko-js/language-server/pull/171) [`6259092`](https://github.com/marko-js/language-server/commit/625909231a4e00d0cf9c4669ab1b470d905028d2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where trailing commas in the arguments of some tags would produce invalid typescript.

- [#171](https://github.com/marko-js/language-server/pull/171) [`70b4703`](https://github.com/marko-js/language-server/commit/70b4703ee585c293b8ec488485001b982f1272aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Use new error location meta data from compiler if available.

## 1.0.16

### Patch Changes

- [#167](https://github.com/marko-js/language-server/pull/167) [`a1df9e4`](https://github.com/marko-js/language-server/commit/a1df9e43cb53398dae3a317adad6d4095655677e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade prettier-plugin-marko

- [#167](https://github.com/marko-js/language-server/pull/167) [`bf5f285`](https://github.com/marko-js/language-server/commit/bf5f2859eefdb5e4817c0122ef9324372c5dbc0a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Strip out attribute modifiers from typescript output.

- [#167](https://github.com/marko-js/language-server/pull/167) [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where scriptlets were not able to be mixed with attribute tags.

- [#167](https://github.com/marko-js/language-server/pull/167) [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where else/else-if tags with attribute tags were getting incorrect completions.

## 1.0.15

### Patch Changes

- [#164](https://github.com/marko-js/language-server/pull/164) [`50e43f1`](https://github.com/marko-js/language-server/commit/50e43f1387ebbcfb36c8120b7e9e1ce5b7b937ce) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#164](https://github.com/marko-js/language-server/pull/164) [`ec60968`](https://github.com/marko-js/language-server/commit/ec60968f49b1e8679bd33f2c7fc2fda69c4251d1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bring printing of hover documentation more inline with the typescript language server.

## 1.0.14

### Patch Changes

- [#162](https://github.com/marko-js/language-server/pull/162) [`67ef015`](https://github.com/marko-js/language-server/commit/67ef0151af21ac9773af36fe7f1ccc20428bf162) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 1.0.13

### Patch Changes

- [#160](https://github.com/marko-js/language-server/pull/160) [`a0e13d8`](https://github.com/marko-js/language-server/commit/a0e13d884c70fb3b1d6d8e5bf3fa39c35b1123a0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where some renderer types were not being constrained enough.

## 1.0.12

### Patch Changes

- [#158](https://github.com/marko-js/language-server/pull/158) [`de0df11`](https://github.com/marko-js/language-server/commit/de0df11ac522b41a0942d0791b69bc7d209aca9c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 1.0.11

### Patch Changes

- [#156](https://github.com/marko-js/language-server/pull/156) [`9c78a83`](https://github.com/marko-js/language-server/commit/9c78a832e55de7f34a5bc6f202e9893ab2937227) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with ts-plugins resolver override not correctly resolving when a mix of Marko and JS files were requested.

## 1.0.10

### Patch Changes

- [#153](https://github.com/marko-js/language-server/pull/153) [`c147a8e`](https://github.com/marko-js/language-server/commit/c147a8eb4c12adde889316c2349df60f26ce4291) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression that caused ts-plugin to crash and a failure to resolve the internal Marko types.

## 1.0.9

### Patch Changes

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade internal dependencies

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Use cached import resolution in more cases

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using deprecated TS apis

## 1.0.8

### Patch Changes

- [#148](https://github.com/marko-js/language-server/pull/148) [`e823df5`](https://github.com/marko-js/language-server/commit/e823df5d8c54aecc0dac7476848d89920896b628) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - No longer use a default `Input` type of `Component['input']` for inline class components.

## 1.0.7

### Patch Changes

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer only importing external components files as a type.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update attr tag generation to be inline with https://github.com/marko-js/marko/pull/1909.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Remove `resolve-from` as a dependency.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade internal dependencies.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve `Input` default types when working inferred from a class / component file.

## 1.0.6

### Patch Changes

- [#144](https://github.com/marko-js/language-server/pull/144) [`6c163f0`](https://github.com/marko-js/language-server/commit/6c163f09ab22a1cd06d736ff3a30ff533429201b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with ScriptInfo not properly being registered via ts-plugin.

## 1.0.5

### Patch Changes

- [#142](https://github.com/marko-js/language-server/pull/142) [`0f14402`](https://github.com/marko-js/language-server/commit/0f14402328f86ab123cdbf098cf850620a0e76b7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve typing of @marko/run projects.

- [#142](https://github.com/marko-js/language-server/pull/142) [`ec79775`](https://github.com/marko-js/language-server/commit/ec7977588385accdddc7375ae0f10d5740877c0c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid crashing ts plugin if there's an error in Marko's ts plugin. Better handle some script extraction errors.

- [#142](https://github.com/marko-js/language-server/pull/142) [`fcf9553`](https://github.com/marko-js/language-server/commit/fcf9553e89f3e64b9dc03716cccdd437bbd1dc7a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve the ts language server default / required configs.

## 1.0.4

### Patch Changes

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using ts.sys.readDirectory for component file scanning (it was extremely slow).

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ignore errors when loading taglibs.

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor the resolver intercepting for Marko files to avoid first putting Marko file resolution through TypeScripts resolver.

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve compiler loading to hit cache more often

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where taglib lookups where not built against the correct directory.

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with [cm][tj]s files not being loaded properly within Marko files.

## 1.0.3

### Patch Changes

- [#138](https://github.com/marko-js/language-server/pull/138) [`5967d7b`](https://github.com/marko-js/language-server/commit/5967d7b201b18405d00820800baf4c0791adcda2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes some caching issues in the TS plugin.

## 1.0.2

### Patch Changes

- [#135](https://github.com/marko-js/language-server/pull/135) [`7344fbc`](https://github.com/marko-js/language-server/commit/7344fbcc538f3464fb19eb963537b30a684e5313) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update special tags syntax highlighting to include `<context>` and remove `<get>` / `<set>`.

- [#135](https://github.com/marko-js/language-server/pull/135) [`7344fbc`](https://github.com/marko-js/language-server/commit/7344fbcc538f3464fb19eb963537b30a684e5313) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add syntax highlighting for tag type params and tag type args.

- [#135](https://github.com/marko-js/language-server/pull/135) [`7344fbc`](https://github.com/marko-js/language-server/commit/7344fbcc538f3464fb19eb963537b30a684e5313) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix syntax highlighting of tag parameters with types.

- [#137](https://github.com/marko-js/language-server/pull/137) [`033394c`](https://github.com/marko-js/language-server/commit/033394c185af66077926a9c39a54f184a4b61e7c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve location where import/export insertions are added to the document.

- [#135](https://github.com/marko-js/language-server/pull/135) [`7344fbc`](https://github.com/marko-js/language-server/commit/7344fbcc538f3464fb19eb963537b30a684e5313) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix syntax highlighting some tags where they begin with a special tag followed by a dash (eg "<if-test>")

## 1.0.1

### Patch Changes

- [`9385a57`](https://github.com/marko-js/language-server/commit/9385a572c69e7536006e63c7a5dcf6c652e40ed0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix readme image links

- [`8dca900`](https://github.com/marko-js/language-server/commit/8dca900fb594365f0b8e950a82d61881eab2f216) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with ts-plugin not being registered.

## 1.0.0

### Major Changes

- [#132](https://github.com/marko-js/language-server/pull/132) [`0fbdfa3`](https://github.com/marko-js/language-server/commit/0fbdfa330a3ca7acc84d5f58b939e18b4fe48abc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Adds TypeScript support.

## 0.17.34

### Patch Changes

- [#128](https://github.com/marko-js/language-server/pull/128) [`3041a4e`](https://github.com/marko-js/language-server/commit/3041a4e0c26968cfa4f2ace464a6b4c2de336b68) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve syntax highlighting for JS style comments in html blocks.

## 0.17.33

### Patch Changes

- [#126](https://github.com/marko-js/language-server/pull/126) [`7eb56d4`](https://github.com/marko-js/language-server/commit/7eb56d4afb6b9ba792a8347f06202c9d20b5a5cf) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade Marko dependencies.

## 0.17.32

### Patch Changes

- [#124](https://github.com/marko-js/language-server/pull/124) [`26c0644`](https://github.com/marko-js/language-server/commit/26c0644cb260723025fbb5c96fbaadb0a5526cf2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Enable Marko's formatter by default without needing to specify it in your vscode config.

## 0.17.31

### Patch Changes

- [#122](https://github.com/marko-js/language-server/pull/122) [`c748adc`](https://github.com/marko-js/language-server/commit/c748adcd1595d595e093d4b64fd48ce9fd63b65b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

* [#122](https://github.com/marko-js/language-server/pull/122) [`c748adc`](https://github.com/marko-js/language-server/commit/c748adcd1595d595e093d4b64fd48ce9fd63b65b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix syntax highlighting for comma after a tag variable.

## 0.17.30

### Patch Changes

- [#120](https://github.com/marko-js/language-server/pull/120) [`536e7f4`](https://github.com/marko-js/language-server/commit/536e7f4044dd85ea23e05331876380d8175bae32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

* [#120](https://github.com/marko-js/language-server/pull/120) [`7200726`](https://github.com/marko-js/language-server/commit/72007269a8923dd9e042fd019c01f3377154a9e1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix syntax error in concise mode grammar regexp.

## 0.17.29

### Patch Changes

- [#116](https://github.com/marko-js/language-server/pull/116) [`7ebc777`](https://github.com/marko-js/language-server/commit/7ebc777067b0d3a22c638eee72b31e8b2a4715cd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement document symbols provider.

* [#118](https://github.com/marko-js/language-server/pull/118) [`7bb0f9a`](https://github.com/marko-js/language-server/commit/7bb0f9a6a2b611c75fcb81ace49b8c91051d0d2c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement hover provider for tag names.

## 0.17.28

### Patch Changes

- [#114](https://github.com/marko-js/language-server/pull/114) [`868a0fa`](https://github.com/marko-js/language-server/commit/868a0fa1930722c8461c4755f0be91433247355a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add auto completion for tag import shorthand.

## 0.17.27

### Patch Changes

- [#112](https://github.com/marko-js/language-server/pull/112) [`7930415`](https://github.com/marko-js/language-server/commit/7930415f18e4f8dfcd736be21c414d4b80e8f458) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve filesystem completions.

* [#112](https://github.com/marko-js/language-server/pull/112) [`2312c36`](https://github.com/marko-js/language-server/commit/2312c365472f4f280c251812f7d56f1e30e72b55) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix embedded language config for sass and less.

## 0.17.26

### Patch Changes

- [#109](https://github.com/marko-js/language-server/pull/109) [`5f0ec0d`](https://github.com/marko-js/language-server/commit/5f0ec0d3f54ff36563bc959ed81e82d0da3adf1b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regexp errors in syntax highlighting

* [#111](https://github.com/marko-js/language-server/pull/111) [`f88ca6d`](https://github.com/marko-js/language-server/commit/f88ca6d3b57fd3401ab715751cba42af24f5f5fc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve completions for file system paths.

- [#109](https://github.com/marko-js/language-server/pull/109) [`771a6e7`](https://github.com/marko-js/language-server/commit/771a6e78c515e9c79d86f2dfe43e536d332be40e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implements document links provider.

## 0.17.25

### Patch Changes

- [#106](https://github.com/marko-js/language-server/pull/106) [`0070dc0`](https://github.com/marko-js/language-server/commit/0070dc010f3d8bdfba1643c8bd8df32023aed392) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implements document highlight provider (currently for stylesheets).

* [#108](https://github.com/marko-js/language-server/pull/108) [`2f9195b`](https://github.com/marko-js/language-server/commit/2f9195b06531613fefc74d0436d557107764cec1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implements references provider (currently for stylesheets).

## 0.17.24

### Patch Changes

- [#105](https://github.com/marko-js/language-server/pull/105) [`09b6a55`](https://github.com/marko-js/language-server/commit/09b6a55e1353317013c68ccc4ba1c0c31fcd4261) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with css extraction

* [#104](https://github.com/marko-js/language-server/pull/104) [`40865d0`](https://github.com/marko-js/language-server/commit/40865d01b7904ffcf874b20f3d663aaef84e3972) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement document color provider (currently just for stylsheets).

- [#100](https://github.com/marko-js/language-server/pull/100) [`6a23259`](https://github.com/marko-js/language-server/commit/6a232590c60dfccf5be69d92556de55b5746e280) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement rename provider (currently just for stylsheets).

* [#102](https://github.com/marko-js/language-server/pull/102) [`928d9dc`](https://github.com/marko-js/language-server/commit/928d9dcbecb6c109d5cfde2f70a8ab7808993d2e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement code action provider (currently just for stylsheets).

## 0.17.23

### Patch Changes

- [#98](https://github.com/marko-js/language-server/pull/98) [`26589ef`](https://github.com/marko-js/language-server/commit/26589ef00a625b0164722c8f0062f394cd00e74e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with diagnostic cache not invalidating.

## 0.17.22

### Patch Changes

- [#96](https://github.com/marko-js/language-server/pull/96) [`7fba1e1`](https://github.com/marko-js/language-server/commit/7fba1e13b8f84e68d53a889525951288da9f6b08) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Better support bracket colorization.

## 0.17.21

### Patch Changes

- [#94](https://github.com/marko-js/language-server/pull/94) [`c724516`](https://github.com/marko-js/language-server/commit/c72451622f4f4411d3dad45cfcc7af9654a9a764) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve syntax highlighting for html mode comments.

* [#94](https://github.com/marko-js/language-server/pull/94) [`bf304da`](https://github.com/marko-js/language-server/commit/bf304dadd5071a01322cef4fa2f5028119221504) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#94](https://github.com/marko-js/language-server/pull/94) [`41b6542`](https://github.com/marko-js/language-server/commit/41b6542834791b4fe4425acd25d5ac2c4b8a38b8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve synyax highlighting for destructured tag variables.

## 0.17.20

### Patch Changes

- [#92](https://github.com/marko-js/language-server/pull/92) [`f0a97e3`](https://github.com/marko-js/language-server/commit/f0a97e39ddd148f160f0e7bab5af2e295edb1588) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve handling of untitled files.

* [#92](https://github.com/marko-js/language-server/pull/92) [`53521d0`](https://github.com/marko-js/language-server/commit/53521d02bd97bddef9c931bb1769b2133d5f0fc9) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add hover provider for inline stylesheets

## 0.17.19

### Patch Changes

- [#88](https://github.com/marko-js/language-server/pull/88) [`c0b7336`](https://github.com/marko-js/language-server/commit/c0b73363b73cd9803c0e58b521b3e1efa84fee7b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with extension release script.

## 0.17.18

### Patch Changes

- [#86](https://github.com/marko-js/language-server/pull/86) [`7c35ae3`](https://github.com/marko-js/language-server/commit/7c35ae3b3aeb6e614355db1d1e0b07435768893d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor to better support embedded services (improved css completions).

* [#86](https://github.com/marko-js/language-server/pull/86) [`7c35ae3`](https://github.com/marko-js/language-server/commit/7c35ae3b3aeb6e614355db1d1e0b07435768893d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Switch to upgraded parser / cst.

## 0.17.17

### Patch Changes

- [#84](https://github.com/marko-js/language-server/pull/84) [`3b41c78`](https://github.com/marko-js/language-server/commit/3b41c78fe63df02e5d340c08cf6a8719153160bd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Extension config improvements, including preventing messing with indentation"

## 0.17.16

### Patch Changes

- [#78](https://github.com/marko-js/language-server/pull/78) [`cb1d8a3`](https://github.com/marko-js/language-server/commit/cb1d8a3841fbf1b624a0483cf06425f48d4f5260) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add error highlighting when an extraneous html closing tag is found

* [#76](https://github.com/marko-js/language-server/pull/76) [`1196b8a`](https://github.com/marko-js/language-server/commit/1196b8aef7ac7f28fe1cbaaf130fb962ede551e2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve highlighting, including concise mode identation tracking, fix issue with commas after attrs and fix cdata/doctype in some cases.

## 0.17.15

### Patch Changes

- [#74](https://github.com/marko-js/language-server/pull/74) [`3e298fc`](https://github.com/marko-js/language-server/commit/3e298fcec6852e2ae1b99a1f4abc0840c243d58e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with unary expressions (eg typeof) in attribute values that were part of a member expression (eg input.typeof) incorrectly highlighting

* [#74](https://github.com/marko-js/language-server/pull/74) [`3e298fc`](https://github.com/marko-js/language-server/commit/3e298fcec6852e2ae1b99a1f4abc0840c243d58e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attribute value highlighting when the value is unenclosed and spans multiple lines

- [#74](https://github.com/marko-js/language-server/pull/74) [`3e298fc`](https://github.com/marko-js/language-server/commit/3e298fcec6852e2ae1b99a1f4abc0840c243d58e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Make concise mode html delimiters more visible.

## 0.17.14

### Patch Changes

- [#72](https://github.com/marko-js/language-server/pull/72) [`b73b33f`](https://github.com/marko-js/language-server/commit/b73b33fe8d6b83f1a149479bb357b60c569d539b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve highlighting for tag variables with a typescript type

* [#72](https://github.com/marko-js/language-server/pull/72) [`f76f84d`](https://github.com/marko-js/language-server/commit/f76f84daa80feeccb85f1d14280480af834a512c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Highlight control flow tags differently from other tags.

## 0.17.13

### Patch Changes

- [#70](https://github.com/marko-js/language-server/pull/70) [`2f05e50`](https://github.com/marko-js/language-server/commit/2f05e50a318e75329aa13774cdc29684990fe618) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improves tag variable highlighting, especially with types

## 0.17.12

### Patch Changes

- [#68](https://github.com/marko-js/language-server/pull/68) [`8c0a6af`](https://github.com/marko-js/language-server/commit/8c0a6afdada3d866d3381a5060bb3e06089ed334) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improves the syntax highlighting for the <html-comment> tag.

## 0.17.11

### Patch Changes

- [#66](https://github.com/marko-js/language-server/pull/66) [`6af8083`](https://github.com/marko-js/language-server/commit/6af8083c69fe02d620985b4166bede74eb5901f3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with builtin tag highlighting when tag name followed by :, - or @.

## 0.17.10

### Patch Changes

- [#64](https://github.com/marko-js/language-server/pull/64) [`cede407`](https://github.com/marko-js/language-server/commit/cede407fbb7676495fe4deb00711f365b50856c4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with manual css extenion on style block

## 0.17.9

### Patch Changes

- [#62](https://github.com/marko-js/language-server/pull/62) [`08231ee`](https://github.com/marko-js/language-server/commit/08231ee22f13c0fc166d2d97b1ca630a6daf96ef) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade package dependencies.

## 0.17.8

### Patch Changes

- [#54](https://github.com/marko-js/language-server/pull/54) [`bfb111f`](https://github.com/marko-js/language-server/commit/bfb111f701f61d98b3df8a56b84838496b2cb95f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve highlighting for script tags.

* [#54](https://github.com/marko-js/language-server/pull/54) [`e29b9d1`](https://github.com/marko-js/language-server/commit/e29b9d17bb7129c8fde3822acee70e38efe96a89) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add syntax highlighting for js/ts style tags

- [#54](https://github.com/marko-js/language-server/pull/54) [`0d9b230`](https://github.com/marko-js/language-server/commit/0d9b2309f85622b9cc850aec83a73539da31e599) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tag variable highlighting

## 0.17.7

### Patch Changes

- [#52](https://github.com/marko-js/language-server/pull/52) [`9fd1c28`](https://github.com/marko-js/language-server/commit/9fd1c280fddf9df9fcd572b24bb30e1ce67794b9) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve syntax highlighting for typescript

## 0.17.6

### Patch Changes

- [#50](https://github.com/marko-js/language-server/pull/50) [`38bf1d7`](https://github.com/marko-js/language-server/commit/38bf1d76edd0e22ecfe20ce9804d807a840c5cf6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix vscode engine version.

## 0.17.5

### Patch Changes

- [#48](https://github.com/marko-js/language-server/pull/48) [`5236ac4`](https://github.com/marko-js/language-server/commit/5236ac464faa7efdad9a7eefd5dfc3c30c3b9e32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with prettier-marko not being bundled or found

## 0.17.4

### Patch Changes

- [#46](https://github.com/marko-js/language-server/pull/46) [`ec6ff7b`](https://github.com/marko-js/language-server/commit/ec6ff7bc284c65fe6f52017df617475acfa51567) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve syntax highlighting, including improved support for future typescript highlighting.

## 0.17.3

### Patch Changes

- [`ec40058`](https://github.com/marko-js/language-server/commit/ec40058651fd9d0158109f5348d22cd5a27b4627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Attempt to fix issue with github release generation

## 0.17.2

### Patch Changes

- [#43](https://github.com/marko-js/language-server/pull/43) [`75b6947`](https://github.com/marko-js/language-server/commit/75b69472509ad820d6e1afa5c3c4fe97fd072d1d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update example image urls

## 0.17.1

### Patch Changes

- [#41](https://github.com/marko-js/language-server/pull/41) [`a4d8a71`](https://github.com/marko-js/language-server/commit/a4d8a719620de49ee296b6c81f7402a9818171c4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Issue with demo images not included in extension.

## 0.17.0

### Minor Changes

- 26a76b7: Upgrade internal tooling. VSCode extension is now bundled for faster startup.

# [0.16.0](https://github.com/marko-js/language-server/compare/marko-vscode@0.15.1...marko-vscode@0.16.0) (2021-11-29)

### Features

- improve support for using custom translators ([02ade04](https://github.com/marko-js/language-server/commit/02ade04fa1dd4dbeb5f40a2ac0259710ce06f455))

## [0.15.1](https://github.com/marko-js/language-server/compare/marko-vscode@0.15.0...marko-vscode@0.15.1) (2021-11-22)

**Note:** Version bump only for package marko-vscode

# [0.15.0](https://github.com/marko-js/language-server/compare/marko-vscode@0.14.1...marko-vscode@0.15.0) (2021-10-22)

### Features

- upgrade marko ([e88875c](https://github.com/marko-js/language-server/commit/e88875cd014ac5539778ab186ff3b9afd4cfbfbe))

## [0.14.1](https://github.com/marko-js/language-server/compare/marko-vscode@0.14.0...marko-vscode@0.14.1) (2021-10-13)

**Note:** Version bump only for package marko-vscode

# [0.14.0](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.6...marko-vscode@0.14.0) (2021-10-13)

### Features

- improve code formatting command ([1733d69](https://github.com/marko-js/language-server/commit/1733d694c16c0ddad72986486b5d53d7fd3b491c))

## [0.13.6](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.5...marko-vscode@0.13.6) (2021-10-12)

**Note:** Version bump only for package marko-vscode

## [0.13.5](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.4...marko-vscode@0.13.5) (2021-10-09)

**Note:** Version bump only for package marko-vscode

## [0.13.4](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.3...marko-vscode@0.13.4) (2021-08-12)

**Note:** Version bump only for package marko-vscode

## [0.13.3](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.2...marko-vscode@0.13.3) (2021-07-29)

**Note:** Version bump only for package marko-vscode

## [0.13.2](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.1...marko-vscode@0.13.2) (2021-07-28)

**Note:** Version bump only for package marko-vscode

## [0.13.1](https://github.com/marko-js/language-server/compare/marko-vscode@0.13.0...marko-vscode@0.13.1) (2021-07-26)

**Note:** Version bump only for package marko-vscode

# [0.13.0](https://github.com/marko-js/language-server/compare/marko-vscode@0.12.1...marko-vscode@0.13.0) (2021-07-26)

### Features

- upgrade to Marko 5, stop surfacing taglib errors ([e9b3a7e](https://github.com/marko-js/language-server/commit/e9b3a7e9a9e14ab31983e52b906b780dd49528a6))

## [0.12.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.12.0...marko-vscode@0.12.1) (2021-07-21)

**Note:** Version bump only for package marko-vscode

# [0.12.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.11.0...marko-vscode@0.12.0) (2021-07-13)

### Features

- syntax highlight new tags, binding syntax and method shorthand ([9c86b38](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/9c86b38373b364d5a5cd10f7b53373dfa8acc529))

# [0.11.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.7...marko-vscode@0.11.0) (2021-06-30)

### Features

- update syntax highlighting ([bc377ae](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/bc377ae2696d4e737958ceca05f00575784f0877))

## [0.10.7](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.6...marko-vscode@0.10.7) (2021-05-05)

**Note:** Version bump only for package marko-vscode

## [0.10.6](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.5...marko-vscode@0.10.6) (2021-03-10)

**Note:** Version bump only for package marko-vscode

## [0.10.5](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.4...marko-vscode@0.10.5) (2021-03-10)

### Bug Fixes

- **marko-vscode:** tag variable destructuring syntax highlighting ([0cb8ee6](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/0cb8ee6c86a162464b9c2fbdd95eee8aabb118cb))

## [0.10.4](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.3...marko-vscode@0.10.4) (2021-02-23)

### Bug Fixes

- **marko-vscode:** concise mode text content shorthand highlight ([1e97a66](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/1e97a669253d54ff1ffdac24ca74577ef2881f12))

## [0.10.3](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.2...marko-vscode@0.10.3) (2021-02-19)

### Bug Fixes

- **marko-vscode:** syntax highlighting improvements ([4228c48](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/4228c48068204fe6f098a3a59e88234e62d1c668))

## [0.10.2](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.1...marko-vscode@0.10.2) (2021-02-11)

### Bug Fixes

- **marko-vscode:** syntax highlighting for attributes with numbers ([79f4012](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/79f4012b651a728e4f21bd12982d462928bb7a89))

## [0.10.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.10.0...marko-vscode@0.10.1) (2021-02-08)

**Note:** Version bump only for package marko-vscode

# [0.10.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.9.0...marko-vscode@0.10.0) (2021-02-07)

### Features

- improve support for future atom client ([54edd9e](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/54edd9e4d0c27938714b3241a01a9c5bf03e5134))

# [0.9.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.8.4...marko-vscode@0.9.0) (2021-02-05)

### Features

- update with latest vscode deps, some refactoring ([006238a](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/006238aa8d972b0a3683a0eaf0038d37af5235fc))

## [0.8.4](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.8.3...marko-vscode@0.8.4) (2020-12-11)

### Bug Fixes

- **marko-vscode:** improve regexp highlighting ([0183e76](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/0183e76))

## [0.8.3](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.8.2...marko-vscode@0.8.3) (2020-12-10)

### Bug Fixes

- **marko-vscode:** improve syntax highlighting ([290a478](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/290a478))

## [0.8.2](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.8.1...marko-vscode@0.8.2) (2020-11-18)

### Bug Fixes

- **marko-vscode:** improve tag var highlighting ([0372458](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/0372458))

## [0.8.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.8.0...marko-vscode@0.8.1) (2020-09-25)

### Bug Fixes

- **marko-vscode:** syntax highlight attribute modifiers ([4291e0d](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/4291e0d))

# [0.8.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.7.1...marko-vscode@0.8.0) (2020-09-22)

### Features

- **marko-vscode:** improve syntax highlighting ([196041f](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/196041f))

## [0.7.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.7.0...marko-vscode@0.7.1) (2020-09-18)

### Bug Fixes

- **marko-vscode:** highlight event handlers ([b3e60a7](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/b3e60a7))

# [0.7.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.6.1...marko-vscode@0.7.0) (2020-09-18)

### Features

- **marko-vscode:** add syntax highlight for shorthand methods ([6f7dc30](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/6f7dc30))

## [0.6.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.6.0...marko-vscode@0.6.1) (2020-08-28)

### Bug Fixes

- make attribute highlight the same as assignments ([ffd164f](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/ffd164f))

# [0.6.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.5.0...marko-vscode@0.6.0) (2020-08-28)

### Features

- improve syntax highlighting ([abd890e](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/abd890e))

# [0.5.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.4.1...marko-vscode@0.5.0) (2020-08-18)

### Features

- **marko-vscode:** allow breakpoints in Marko files ([7d3b872](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/7d3b872))

## [0.4.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.4.0...marko-vscode@0.4.1) (2019-12-04)

### Bug Fixes

- never attribute takes precidence ([93a1b44](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/93a1b44))

# [0.4.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.3.1...marko-vscode@0.4.0) (2019-12-04)

### Features

- add never type to attr def to allow blacklisting attrs ([0ef17c6](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/0ef17c6))

## [0.3.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.3.0...marko-vscode@0.3.1) (2019-10-18)

### Bug Fixes

- **language-server:** improve syntax highlighting for embedded js ([7f5760b](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/7f5760b))

# [0.3.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.7...marko-vscode@0.3.0) (2019-10-18)

### Features

- **language-server:** add support for legacy dynamic attrs ([6ea0ddd](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/6ea0ddd))

## [0.2.7](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.6...marko-vscode@0.2.7) (2019-10-18)

### Bug Fixes

- **language-server:** issue with checking for older Marko versions ([c8315f8](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/c8315f8))

## [0.2.6](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.5...marko-vscode@0.2.6) (2019-10-16)

### Bug Fixes

- clear Marko caches between completions ([677fc01](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/677fc01))

## [0.2.5](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.4...marko-vscode@0.2.5) (2019-08-27)

**Note:** Version bump only for package marko-vscode

## [0.2.4](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.3...marko-vscode@0.2.4) (2019-08-22)

### Bug Fixes

- **marko-vscode:** add vscodeignore file ([b5ef205](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/b5ef205))

## [0.2.3](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.2...marko-vscode@0.2.3) (2019-08-22)

### Bug Fixes

- postpublish script ([dd44896](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/dd44896))

## [0.2.2](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.1...marko-vscode@0.2.2) (2019-08-22)

### Bug Fixes

- missing tslib dependency ([fa86608](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/fa86608))

## [0.2.1](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.2.0...marko-vscode@0.2.1) (2019-08-22)

### Bug Fixes

- improve deployment scripts ([51e5915](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/51e5915))

# [0.2.0](https://github.com/marko-js/language-server/tree/main/clients/vscode/compare/marko-vscode@0.0.3...marko-vscode@0.2.0) (2019-08-22)

### Bug Fixes

- gif url to include raw as query param ([1fdedd9](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/1fdedd9))

### Features

- javascript autocomplete and fixed issues with style ([9b84dd2](https://github.com/marko-js/language-server/tree/main/clients/vscode/commit/9b84dd2))
