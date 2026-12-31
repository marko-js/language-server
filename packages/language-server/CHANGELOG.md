# Change Log

## 4.0.1

### Patch Changes

- [#685](https://github.com/marko-js/language-server/pull/685) [`4f58c95`](https://github.com/marko-js/language-server/commit/4f58c95c0bb18e3a187b0f803051ac9569217a69) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix a `Cannot read properties of undefined (reading 'range')` error in VS Code, and a missing outline, while a tag is not closed yet.
- Updated dependencies [[`4f58c95`](https://github.com/marko-js/language-server/commit/4f58c95c0bb18e3a187b0f803051ac9569217a69)]:
  - @marko/language-tools@4.0.1

## 4.0.0

### Major Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - TypeScript features in templates now come from TypeScript 7's own language server, reading `.marko` files through the `@marko/language-tools` content mapper. This server no longer embeds a TypeScript language service: it provides Marko's own features (tags, attributes, formatting, compiler diagnostics, and the HTML and CSS in templates), and an editor runs `tsc --lsp --stdio` (initialized with `{ "runExternalCode": true }`) alongside it. The `typescript` dependency and the browser build's `ScriptPlugin`, `setSystem`, `documents.projectVersion` and `workspace.getConfig` exports are removed. "Show Extracted Script Output" shows what the content mapper generates for a template, with default compiler options.

  A syntax error in a template's script is reported by both servers. A client that asks one server alone for renames and document highlights (eg Zed) passes the new `typescript` initialization option (`true` when TypeScript serves every template, or `"configured"` when it serves those of projects naming the content mapper) with `leaveToTypeScript: ["rename", "documentHighlight"]`, so this server, which answers them only in the CSS of templates, stops offering them and the client asks TypeScript. When templates are added or removed, the server touches `node_modules/.cache/marko/templates-changed`, which the content mapper has TypeScript watch, so the tags other templates see are refreshed.

### Minor Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Compiler diagnostics, quick fixes and the compiled output preview now come from `@marko/compiler/core` (`analyze`, `migrate` and `compile`), and tags from the compiler's `Project` lookups. Diagnostics include what analysis finds (eg a tag with no entry point, or a tag variable on a tag that returns nothing), not only what parsing and migrating do. A problem in a template the open one uses is reported at the top of the open one, with a link to where it is. Changes on disk are reported to the compiler by path, so it keeps what they leave unchanged; a lockfile changing (Bun's too, now) still starts over. A project whose compiler is older than these entries gets one diagnostic saying to update `marko` and `@marko/compiler`.

  `@marko/language-tools` adds `Project.getCoreCompiler` and `Project.invalidate`.

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Tags are completed right after a `<`. A document's outline is nested, and names a tag by its tag variable (`count` for `<let/count=0>`). Accessibility problems have the rule as their `code`, with a link to its documentation, and `axe-core` as their `source` (it was `axe-core(rule)`). A request for a document that is neither open nor on disk (eg one deleted since) is answered with `null` or an empty list, not an error.

### Patch Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A document's accessibility problems are found again only when its text changes. They were looked for in every open document after any edit or change on disk, which took about 8ms a document and held up other requests meanwhile.

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Name an attribute tag in a document's outline as it is written (`@prefix-icon`), not by the last letter of its name.

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a file from disk again once it is closed with edits that were never saved, instead of keeping the discarded text for the files that import it.
- Updated dependencies [[`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b), [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b), [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b)]:
  - @marko/language-tools@4.0.0

## 3.7.2

### Patch Changes

- [#670](https://github.com/marko-js/language-server/pull/670) [`c6546f0`](https://github.com/marko-js/language-server/commit/c6546f078db5dc60704136cd998fa9641e864799) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a `<!-- use tags -->` or `<!-- use class -->` comment that comes before a template's `<!doctype html>`, or after another comment at its start, as the compiler does.
- Updated dependencies [[`c6546f0`](https://github.com/marko-js/language-server/commit/c6546f078db5dc60704136cd998fa9641e864799)]:
  - @marko/language-tools@3.0.2

## 3.7.1

### Patch Changes

- [#669](https://github.com/marko-js/language-server/pull/669) [`30836de`](https://github.com/marko-js/language-server/commit/30836def639d6e206a57579dfebf8335ffae8984) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Export a template's API again in a Marko 5 app with `@marko/run`, which reads it to type a layout's input: a Tags API layout failed with `@marko/run` before 0.11.19, and one whose `<return>` reads its input failed with `Type 'Input' recursively references itself as a base type`.
- Updated dependencies [[`30836de`](https://github.com/marko-js/language-server/commit/30836def639d6e206a57579dfebf8335ffae8984)]:
  - @marko/language-tools@3.0.1

## 3.7.0

### Minor Changes

- [#665](https://github.com/marko-js/language-server/pull/665) [`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A template's declaration is now the one TypeScript emits for its script, which `mtc` writes as `x.d.marko.ts` (where it wrote a Marko syntax `x.d.marko`). It names only Marko's public types, as one written by hand would, so it is typed by whatever tools and runtime read it: `Marko.Template<Input, Return>`, or for a generic template `Marko.TemplateOf<<T>(input: Input<T>) => Return>`, its signature (which Marko's types declare as of `marko` 5.41 and 6.5, so a generic template is typed with at least those), from which a tag infers its type arguments. A generic template's own methods (`render`, `mount`, …) take its input for its type parameters' constraints, so a caller with a given input asserts it as a template of that input: `const numbers = List as Marko.Template<Input<number>>;`. A tag of a template is checked against the template's input alone, so its errors name that input, and Marko 5's directives (`key`, `no-update`, …), which a Class API template checks apart, are no longer offered among its attributes; a Tags API template has none, so they are attributes passed to its input. A legacy `x.d.marko` written by hand beside a template still stands in for it, and ships as it is written. A template no longer exports `"~api"`, the API it is written in: `@marko/run` reads that from a Class API template's `Component`.

  A template's code is checked as the function the template's value is typed from: `input` is its parameter (its hover reads `(parameter) input: Input`) and `this` is the module's `undefined`, so reading a property of `this` reports that it is possibly undefined.

  `Processors`' `printTypes`, the print context's `printer`, `typeChecker`, `sourceFile` and `formatSettings`, and the `INTERNAL_API_VAR` and `INTERNAL_API_EXPORT_NAME` exports are removed from `@marko/language-tools`: the declaration is TypeScript's own.

### Patch Changes

- [#665](https://github.com/marko-js/language-server/pull/665) [`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A Class API template's type has its `Component` (`Marko.Template<Input, void> & { Component: typeof Component }`), in the declaration `mtc` emits for it too, which tells it from one written in the Tags API. A tag's body is given by the key of its template's API (`renderBody` or `content`), as the compiler gives it, whatever the tag's input declares; a tag's value typed by hand (eg a dynamic tag's `Marko.Template<Input>`) takes it by the key its input declares.

- [#664](https://github.com/marko-js/language-server/pull/664) [`8dd3cec`](https://github.com/marko-js/language-server/commit/8dd3ceca3ffbbef98800577f8d3fb05b96776afc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A project's own template is typed from its source, whatever `x.d.marko.ts` sits beside it, as a `.ts` file is with a `.d.ts` beside it. The declaration types the template for other projects (eg in a package). A legacy `x.d.marko` still stands in for a template wherever it is.
- Updated dependencies [[`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f), [`10dd629`](https://github.com/marko-js/language-server/commit/10dd6293e60018527a61c17ad0d5040bb315d002), [`8dd3cec`](https://github.com/marko-js/language-server/commit/8dd3ceca3ffbbef98800577f8d3fb05b96776afc), [`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f)]:
  - @marko/language-tools@3.0.0

## 3.6.0

### Minor Changes

- [#655](https://github.com/marko-js/language-server/pull/655) [`a6bfe6f`](https://github.com/marko-js/language-server/commit/a6bfe6ffb1d1788f836c456b32ed682237d5f9ad) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A template with a `x.d.marko.ts` beside it is typed by that declaration in the editor and in `mtc`, as a `.js` file is by its `.d.ts`, and as TypeScript itself reads one for an import of `x.marko`. A legacy Marko syntax `x.d.marko` is read as before, where there is no `x.d.marko.ts`. `@marko/language-tools` adds `getTemplateDeclaration`, which finds a template's declaration as they do.

### Patch Changes

- [#658](https://github.com/marko-js/language-server/pull/658) [`8213308`](https://github.com/marko-js/language-server/commit/8213308435bca46e15780e92788bb5965e2ef0a2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - In a Class API template, check Marko 5's directives on a tag (`key`, `no-update`, …) as Marko's directives, apart from the tag's input: where a tag's input declares an attribute of the same name (eg `key`), the directive was checked (and hovered) as that attribute. A tag's input is then checked against what the tag declares alone, which is faster for every tag, and an error that named `Directives & Input` names `Input`. In a Tags API template, which has no directives, such a name is an attribute like any other: one the tag does not declare is reported.

- [#661](https://github.com/marko-js/language-server/pull/661) [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update Marko to 5.43, whose types declare `Marko.ComponentInput` and `Marko.ComponentOf`. A split component's template now takes its input and names its component by them (`Marko.ComponentInput<typeof import("./x.component")>`, `Marko.ComponentOf<…>`), where it used internal types.

- [#651](https://github.com/marko-js/language-server/pull/651) [`96e2c40`](https://github.com/marko-js/language-server/commit/96e2c408b07b170d2c8b9d6200135df46c8d0a83) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update Marko to 5.41 and 6.5 (`@marko/compiler` 5.43.5), whose types declare `Marko.TemplateOf`.

- [#652](https://github.com/marko-js/language-server/pull/652) [`fbf29e7`](https://github.com/marko-js/language-server/commit/fbf29e73c226aaea04e79f2df6d58235c376b63c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report a tag whose taglib names a file that does not exist (eg a `types` path in `marko.json`) with TypeScript's "Cannot find module" at the tag, in the editor too, where it was not reported.

- [#661](https://github.com/marko-js/language-server/pull/661) [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type `$global` as `Run.Context` in a project with `@marko/run`'s types (a route's own, where `@marko/run` generates one) and as `Marko.Global` otherwise, decided from the project's installed types. It was `MarkoRun.Context`, a name `@marko/run` has deprecated, read under a suppressed error in every template. A project's type libraries are now resolved for that project, where every project was given the first one's.

- [#657](https://github.com/marko-js/language-server/pull/657) [`ea476ab`](https://github.com/marko-js/language-server/commit/ea476ab2b9cd66e8863ce0be8899c88babba40a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a discovered template's module once per template that uses it, by its type, rather than at each of its tags: a tag whose taglib names a file that does not exist is reported ("Cannot find module") at the first tag naming it, and no longer also as an `unknown` object at each tag. An installed JavaScript template that ships no declaration is treated as TypeScript treats an untyped JavaScript package: it is not read, so `strict` reports its module once ("Could not find a declaration file") and nothing else, and its tag takes any input, where each of its tags was also reported as an `unknown` object (or, without `strict`, as not callable).

- [#659](https://github.com/marko-js/language-server/pull/659) [`baf5239`](https://github.com/marko-js/language-server/commit/baf5239f56bcccbe2be10080d316ad90a4b849b2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a `<!-- use tags -->` or `<!-- use class -->` comment at the start of a template: it was never found (the parser gives a comment to the node after it), so a template that says its API only by one was typed as the Class API.
- Updated dependencies [[`8213308`](https://github.com/marko-js/language-server/commit/8213308435bca46e15780e92788bb5965e2ef0a2), [`80c4238`](https://github.com/marko-js/language-server/commit/80c42383f4b30256ea98fcd963cfb62ca1adb766), [`e90cb63`](https://github.com/marko-js/language-server/commit/e90cb6307729d4096ee44b4df98c0976c746c300), [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45), [`96e2c40`](https://github.com/marko-js/language-server/commit/96e2c408b07b170d2c8b9d6200135df46c8d0a83), [`fbf29e7`](https://github.com/marko-js/language-server/commit/fbf29e73c226aaea04e79f2df6d58235c376b63c), [`a6bfe6f`](https://github.com/marko-js/language-server/commit/a6bfe6ffb1d1788f836c456b32ed682237d5f9ad), [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45), [`ba745ef`](https://github.com/marko-js/language-server/commit/ba745efd8ca80db46425bd5e91f6b143fa2392f7), [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45), [`ea476ab`](https://github.com/marko-js/language-server/commit/ea476ab2b9cd66e8863ce0be8899c88babba40a1), [`baf5239`](https://github.com/marko-js/language-server/commit/baf5239f56bcccbe2be10080d316ad90a4b849b2)]:
  - @marko/language-tools@2.9.0

## 3.5.2

### Patch Changes

- [#642](https://github.com/marko-js/language-server/pull/642) [`4f2c7a0`](https://github.com/marko-js/language-server/commit/4f2c7a0becf07cabc8eb5353936a0df6a0ad8fcb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.22.1, @marko/compiler 5.43.3 and prettier-plugin-marko 4.1.4, which all build on it: it fixes several misparses, reports unfinished concise constructs at EOF, and names what was unfinished in EOF diagnostics (eg "EOF reached while parsing scriptlet").

- [#644](https://github.com/marko-js/language-server/pull/644) [`a6fd8de`](https://github.com/marko-js/language-server/commit/a6fd8de048a1d418571e527a8a613fb387e10e8a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.22.2 and @marko/compiler 5.43.4: a line comment in a text tag's open tag (`<script// a</script>`) no longer throws, and templates parse faster.
- Updated dependencies [[`a6fd8de`](https://github.com/marko-js/language-server/commit/a6fd8de048a1d418571e527a8a613fb387e10e8a), [`4f2c7a0`](https://github.com/marko-js/language-server/commit/4f2c7a0becf07cabc8eb5353936a0df6a0ad8fcb), [`42dd5e9`](https://github.com/marko-js/language-server/commit/42dd5e9189297eaa319a2d64ccc83cb6a1e18ae6), [`a6fd8de`](https://github.com/marko-js/language-server/commit/a6fd8de048a1d418571e527a8a613fb387e10e8a)]:
  - @marko/language-tools@2.8.2

## 3.5.1

### Patch Changes

- [#641](https://github.com/marko-js/language-server/pull/641) [`687d7f0`](https://github.com/marko-js/language-server/commit/687d7f065a31443e51a3ec1df4c80f1c905ef21e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type a template's `render`, `mount` and other methods with the Marko runtime's own `Marko.Template` rather than a copy of its methods in every template, so hovers on them show the runtime's documentation and the generated code is smaller (by over a third for `marko@5` templates) and go to definition from one lands in the runtime's types. A template's class is declared rather than written as an expression, so `mtc` writes declarations without spelling out each template's members (a tenth faster on large projects). On `marko@5` a template's `render` and `renderSync` return the runtime's `Marko.Out` and `Marko.RenderResult` (whose `getComponent()` is a `Marko.Component`, rather than the template's own component), and a generic template's `render` takes what the runtime's does (with marko 5.40.3 or later, a stream or a callback). `extractScript`'s `runtimeTypesCode` option and `Project.getTypeLibs()`'s `markoTypesCode` are no longer used and are deprecated.

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report a placeholder or attribute value that does not parse (eg `${count count}` or `data-x=[#2](https://github.com/marko-js/language-server/issues/2)`) where it is, without the errors it used to cause in the code around it: a placeholder is written in brackets and an attribute value unwrapped, which TypeScript recovers from within the placeholder or the attribute.

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Check a template's Marko diagnostics and apply its fixes with its own project's translator. Projects on different Marko runtimes sharing one `@marko/compiler` (eg a pnpm workspace with Marko 5 and Marko 6 packages) got the translator of whichever project was loaded last, so a Marko 5 template could lose its fixes, or a Marko 6 template be checked as Marko 5.

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refresh the tags templates see when a tags directory (or a tag's directory in it) is moved or deleted as a whole, and when a tsconfig a project extends (eg `tsconfig.base.json`) changes. The VS Code extension also watches `.cjs` files, which its list named as a second `.cts`.
- Updated dependencies [[`fd13ce4`](https://github.com/marko-js/language-server/commit/fd13ce47ba09a964fc0786d857f6671fc0adc77b), [`687d7f0`](https://github.com/marko-js/language-server/commit/687d7f065a31443e51a3ec1df4c80f1c905ef21e), [`e7927c3`](https://github.com/marko-js/language-server/commit/e7927c39dd81ecde9b93140c42dfe1cdb07a0895), [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627), [`e7927c3`](https://github.com/marko-js/language-server/commit/e7927c39dd81ecde9b93140c42dfe1cdb07a0895), [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627), [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627), [`ba3036f`](https://github.com/marko-js/language-server/commit/ba3036f5de49373bda582c0c87c2d124ae41f04f)]:
  - @marko/language-tools@2.8.1

## 3.5.0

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

- [#622](https://github.com/marko-js/language-server/pull/622) [`e7c6d02`](https://github.com/marko-js/language-server/commit/e7c6d021b54eccb71a3d7eb40265469d65648bae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Clear caches only when a watched file is created or deleted, or a `marko.json`, `marko-tag.json`, `package.json`, `tsconfig.json`, `jsconfig.json` or lockfile changes, instead of on every save. A document's cached parse is now freed along with the document.

- [#622](https://github.com/marko-js/language-server/pull/622) [`e7c6d02`](https://github.com/marko-js/language-server/commit/e7c6d021b54eccb71a3d7eb40265469d65648bae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop reading attribute definitions and tag metadata through the taglib lookup, which newer compilers no longer provide. Attribute names complete from TypeScript alone, Marko 5's `:scoped` and `:no-update` modifiers are no longer completed, and go to definition no longer jumps from an attribute name into taglib JSON. Tag name completion no longer shows taglib descriptions, snippets or deprecation marks: document a tag with a comment above its template's `Input` instead.
- Updated dependencies [[`a0976fd`](https://github.com/marko-js/language-server/commit/a0976fd7f2814d4fa8aec7f81a852786d865729d), [`769f260`](https://github.com/marko-js/language-server/commit/769f26074bc98bc3939a4d2e2ceda804110ecbea), [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477), [`032f161`](https://github.com/marko-js/language-server/commit/032f1619030d25dda50463e95552e7215ac71f65), [`34cec3a`](https://github.com/marko-js/language-server/commit/34cec3a631ccc1636e7b0970d08000c18ceb09d3), [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477), [`f17afc5`](https://github.com/marko-js/language-server/commit/f17afc5328dbe510372469ff57f1b1bc42f42c06), [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477), [`cdb1bc1`](https://github.com/marko-js/language-server/commit/cdb1bc163a0a4f34100b39a98c8b509713e883e0), [`34cec3a`](https://github.com/marko-js/language-server/commit/34cec3a631ccc1636e7b0970d08000c18ceb09d3), [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0), [`6da4c1f`](https://github.com/marko-js/language-server/commit/6da4c1feac9631152d8f476866741648b355962e), [`f6dd547`](https://github.com/marko-js/language-server/commit/f6dd547d0f1c15e18e3b2a79b5733bfe9805172e), [`e0db358`](https://github.com/marko-js/language-server/commit/e0db358d89e6d10f43eb784eb46fab1c568f5dcb), [`ff493a0`](https://github.com/marko-js/language-server/commit/ff493a028838496832f9c995c9931d0f46417cac), [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477), [`4b5a9a0`](https://github.com/marko-js/language-server/commit/4b5a9a0d6fdabf2a1f6752930ead04588dc4dcfd), [`0e1c24a`](https://github.com/marko-js/language-server/commit/0e1c24aaff29e5869b1d9f874ecc03d62a6e3d8a), [`be61d84`](https://github.com/marko-js/language-server/commit/be61d84304509948567ca70a413f1176461204fe)]:
  - @marko/language-tools@2.8.0

## 3.4.1

### Patch Changes

- [#611](https://github.com/marko-js/language-server/pull/611) [`b271697`](https://github.com/marko-js/language-server/commit/b27169714a290c1961b74066e0e4f55129df03b1) Thanks [@saiponnada](https://github.com/saiponnada)! - Update axe-core to 4.14, enabling the new `aria-tab-name` rule and dropping the deprecated `audio-caption` rule.

- [#608](https://github.com/marko-js/language-server/pull/608) [`6d1f577`](https://github.com/marko-js/language-server/commit/6d1f577358e3f0071b41795eecddd1f3c9a49a44) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.18.0, which ends a type at a trailing `void`, reads a TypeScript `!` after an operand as a non-null assertion, reads `delete` as an operator, and reads types in scriptlets, so templates using them are no longer misparsed.

- [#612](https://github.com/marko-js/language-server/pull/612) [`0e40de9`](https://github.com/marko-js/language-server/commit/0e40de929420db5281bfaf84587703ea485bf762) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.20.0, which names an open tag that ends before its name (eg a concise line of just `,`, as while typing) instead of leaving it nameless, which failed the whole template's analysis. It also ignores concise lines starting with `;`, reads a concise line starting with `[` as an attribute group, reads concise tag names starting with `-` (eg `-if`), and reports code after a `;` line's html comment.

- [#603](https://github.com/marko-js/language-server/pull/603) [`e4cd501`](https://github.com/marko-js/language-server/commit/e4cd501e22f380345917fbfb233791124a44eec2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Keep formatting Marko files when the project's prettier config lists `plugins`, which replaced the Marko plugin so "Format Document" failed with `Couldn't resolve parser "marko"` and code-action fixes were left unformatted. The config's plugins are now resolved from the config file and loaded beside the Marko plugin, and one that cannot be loaded is skipped rather than failing the format.

- [#601](https://github.com/marko-js/language-server/pull/601) [`2eb4dee`](https://github.com/marko-js/language-server/commit/2eb4deeb7f2a47bac574df531f6da0dd6ff1e21f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update prettier-plugin-marko to 4.1.1, so formatting a template whose code does not parse yet keeps the `async` on shorthand methods and the `$` on scriptlets, and no longer lets a trailing line comment in an attribute value swallow the rest of the tag.

- [#604](https://github.com/marko-js/language-server/pull/604) [`dec73df`](https://github.com/marko-js/language-server/commit/dec73df3752d261df8f50433c7257779de6f6fa6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update prettier-plugin-marko to 4.1.3, so formatting keeps the comments inside an open tag, which it deleted before, and no longer doubles the backslashes in text. A line comment that ends a tag var is moved into a block comment, since it would otherwise swallow the rest of the tag.

- Updated dependencies [[`6d1f577`](https://github.com/marko-js/language-server/commit/6d1f577358e3f0071b41795eecddd1f3c9a49a44), [`0e40de9`](https://github.com/marko-js/language-server/commit/0e40de929420db5281bfaf84587703ea485bf762)]:
  - @marko/language-tools@2.7.1

## 3.4.0

### Minor Changes

- [#588](https://github.com/marko-js/language-server/pull/588) [`9b627df`](https://github.com/marko-js/language-server/commit/9b627df21b63f9aeecd04780b9336ac3b734fa17) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support the `async` shorthand method modifier, eg `<button async onClick() { await save() }>`, so its body type-checks as an async function.

### Patch Changes

- [#590](https://github.com/marko-js/language-server/pull/590) [`52fe463`](https://github.com/marko-js/language-server/commit/52fe463be3bf2beb31bc61ae754a4b5a427c2ebc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update prettier-plugin-marko to 4.1, so formatting keeps the `async` keyword on shorthand methods.

- Updated dependencies [[`9b627df`](https://github.com/marko-js/language-server/commit/9b627df21b63f9aeecd04780b9336ac3b734fa17)]:
  - @marko/language-tools@2.7.0

## 3.3.6

### Patch Changes

- [#584](https://github.com/marko-js/language-server/pull/584) [`4e2cedc`](https://github.com/marko-js/language-server/commit/4e2cedc587c45f1991dc42ef1d886540665a0684) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop leaking the internal `"~api"` export into generated `.d.marko` files.

- Updated dependencies [[`4e2cedc`](https://github.com/marko-js/language-server/commit/4e2cedc587c45f1991dc42ef1d886540665a0684)]:
  - @marko/language-tools@2.6.8

## 3.3.5

### Patch Changes

- [#577](https://github.com/marko-js/language-server/pull/577) [`23c88e8`](https://github.com/marko-js/language-server/commit/23c88e878dcae24d13cacf4793a8b63be4bdab0c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update `@marko/compiler` to 5.41.7 and `marko` to 5.39.27.

- Updated dependencies [[`23c88e8`](https://github.com/marko-js/language-server/commit/23c88e878dcae24d13cacf4793a8b63be4bdab0c)]:
  - @marko/language-tools@2.6.7

## 3.3.4

### Patch Changes

- [#575](https://github.com/marko-js/language-server/pull/575) [`c42fed4`](https://github.com/marko-js/language-server/commit/c42fed47194b731f769ac19a5346e6c4128c0940) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Load the shipped `marko.internal.d.ts` from the installed `@marko/language-tools` rather than resolving it from the project being checked, so `mtc` no longer fails with "Could not resolve marko type files." in pnpm projects where `@marko/language-tools` is only a transitive dependency.

- Updated dependencies [[`c42fed4`](https://github.com/marko-js/language-server/commit/c42fed47194b731f769ac19a5346e6c4128c0940)]:
  - @marko/language-tools@2.6.6

## 3.3.3

### Patch Changes

- [#566](https://github.com/marko-js/language-server/pull/566) [`e193905`](https://github.com/marko-js/language-server/commit/e1939050cc5ba6a4a77014c91fa7bc1194458938) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update `@marko/compiler`, `marko`, and `prettier-plugin-marko` to their latest releases.

- Updated dependencies [[`e193905`](https://github.com/marko-js/language-server/commit/e1939050cc5ba6a4a77014c91fa7bc1194458938)]:
  - @marko/language-tools@2.6.5

## 3.3.2

### Patch Changes

- [#556](https://github.com/marko-js/language-server/pull/556) [`58c250b`](https://github.com/marko-js/language-server/commit/58c250b5c193586b0ccdefa9aa3f030d58687e91) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix the path in a custom tag's "discovered from" hover, which was computed against the importing file instead of its directory. A sibling `counter.marko` showed as `../counter.marko`; it now reads `counter.marko`.

## 3.3.1

### Patch Changes

- [#554](https://github.com/marko-js/language-server/pull/554) [`155a554`](https://github.com/marko-js/language-server/commit/155a554354d66d777848f77d6093013b8bcd2860) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Handle standalone `.ts`/`.js` files in the script service. A non-Marko script file was previously run through Marko extraction, so its diagnostics, hover and completion were dropped or mispositioned. Plain script files are now mapped one-to-one to the TypeScript language service, letting an embedder without a native TypeScript service (eg the in-browser playground) get language features for them.

## 3.3.0

### Minor Changes

- [#552](https://github.com/marko-js/language-server/pull/552) [`acbe5ed`](https://github.com/marko-js/language-server/commit/acbe5eddd881f849f6b411b6b6f080c5fccbaac5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add `@marko/language-server/browser`, a browser-consumable entry that exposes the embedded services (Marko + TypeScript + CSS) and the seams a non-Node host must fill, so the language server can run in a Web Worker (eg the markojs.com playground).

## 3.2.5

### Patch Changes

- [#546](https://github.com/marko-js/language-server/pull/546) [`9686aae`](https://github.com/marko-js/language-server/commit/9686aaef8651e1905c4fb59c941c4ff069ae19d8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Register file watchers with the client so on-disk changes to Marko-relevant files (imported components, TS modules, styles, tag definitions, tsconfig, and dependency manifests) invalidate the server's caches. Previously only VS Code — which watches these files client-side — stayed in sync; editors like Zed left intellisense stale until the server restarted.

## 3.2.4

### Patch Changes

- [#547](https://github.com/marko-js/language-server/pull/547) [`58e58ef`](https://github.com/marko-js/language-server/commit/58e58ef96578334c2251812933cab8f674031bb2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade `htmljs-parser` to `^5.12.1`, which fixes a parse error where a `<`/`>` comparison inside a `static`/`server`/`client` function with a return-type annotation was treated as a generic bracket, swallowing the rest of the template (e.g. breaking "Show Extracted Script Output").

- Updated dependencies [[`58e58ef`](https://github.com/marko-js/language-server/commit/58e58ef96578334c2251812933cab8f674031bb2)]:
  - @marko/language-tools@2.6.3

## 3.2.3

### Patch Changes

- [#541](https://github.com/marko-js/language-server/pull/541) [`6d688b7`](https://github.com/marko-js/language-server/commit/6d688b7860d36f80a69a343843f4c8892689ac80) Thanks [@vwong](https://github.com/vwong)! - Fix `getComponentName` leaving a trailing `]` in the generated identifier when a component file has a bracketed variant suffix (e.g. `my-button[variant].marko`). The stray `]` produced invalid TypeScript (`const MyButtonVariant] = new …`) which caused TS1005/TS1134/TS1389 parse errors.

- Updated dependencies [[`6d688b7`](https://github.com/marko-js/language-server/commit/6d688b7860d36f80a69a343843f4c8892689ac80)]:
  - @marko/language-tools@2.6.2

## 3.2.2

### Patch Changes

- [#539](https://github.com/marko-js/language-server/pull/539) [`68fea3b`](https://github.com/marko-js/language-server/commit/68fea3bc99e0a3958db33d1073bf664d055090fa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add "Show Compiled DOM/HTML Output" debug commands to view the JavaScript a Marko template compiles to for the `dom` or `html` target (always esm).

## 3.2.1

### Patch Changes

- [#531](https://github.com/marko-js/language-server/pull/531) [`914ddda`](https://github.com/marko-js/language-server/commit/914ddda97f209e40ebf3bc566fcd1fb692ea3ab4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Complete the tag name inside a shorthand import string (eg `import Foo from "<foo>"`) the same way an open tag name is completed: suggestions filter and sort on the bare tag name, are prioritized above TypeScript's module-specifier completions, and only add the closing `>` when it isn't already present.

- [#532](https://github.com/marko-js/language-server/pull/532) [`2b7a1ba`](https://github.com/marko-js/language-server/commit/2b7a1badf817175d9873c8eaed0d36e75426ef56) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop the TypeScript Server plugin from interfering with other plugins (such as Vue's) in projects that don't use Marko. Because the plugin is injected into the editor's shared TypeScript Server for every workspace, it previously patched the shared language service host even where no Marko files exist, which broke diagnostics, go-to-definition, and rename in `.vue` files. It now stays inert unless the project actually uses Marko.

- Updated dependencies [[`1091b69`](https://github.com/marko-js/language-server/commit/1091b69cd8f95be3aae35560ac0d48ae8c70dc52), [`6450d18`](https://github.com/marko-js/language-server/commit/6450d1855d519922eaf48d91a7cda90afaac4183)]:
  - @marko/language-tools@2.6.1

## 3.2.0

### Minor Changes

- [#528](https://github.com/marko-js/language-server/pull/528) [`a27cf25`](https://github.com/marko-js/language-server/commit/a27cf25c34eb12bc085d531497c83682407056c6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Complete enum attribute values as a snippet choice. Attributes with a fixed set of allowed values (e.g. `dir`, `contenteditable`, `enterkeyhint`) now insert a pick-list of those values instead of an empty `=""`.

## 3.1.0

### Minor Changes

- [#527](https://github.com/marko-js/language-server/pull/527) [`e72de5b`](https://github.com/marko-js/language-server/commit/e72de5ba7b6d5478bf6bf62c9400fe2f9c06cbe3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add CSS module support (`*.module.css`, `*.module.scss`, `*.module.less`).

  Importing a CSS module from a `.marko` file now produces a virtual TypeScript module typed from the stylesheet's class and id selectors. This enables completion, hover, go-to-definition, find-references and rename for the imported class/id names, and surfaces type errors for names that do not exist. `@marko/type-check` (`mtc`) checks the same usage and emits the conventional `foo.module.css.d.ts` declaration. In editors, Marko only resolves `*.module.css` imports for `.marko` files — imports in plain `.ts`/`.tsx` files fall through to normal TypeScript resolution (which picks up that emitted declaration, or whatever CSS-modules setup you already use), so Marko never hijacks resolution for non-Marko files.

  Marko's embedded CSS module blocks (`<style/styles>`, including `<style.scss/styles>` etc.) are typed the same way: the tag variable becomes an object of the block's class/id names instead of an `HTMLStyleElement`, so `styles.foo` is type-checked and its references/renames stay in sync with the selectors in the `<style>` block.

- [#525](https://github.com/marko-js/language-server/pull/525) [`e9e0dbd`](https://github.com/marko-js/language-server/commit/e9e0dbdff302a7562978d5a55b1c5c1e99037e88) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Surface Marko compiler diagnostic fixes as in-editor code actions. Compiler plugins can attach a `fix` to a diagnostic (an in-place AST edit, e.g. the `data` -> `input` migration), and the language server now offers these as:

  - per-diagnostic `quickfix` actions, and
  - a batched `source.fixAll.marko` source action that applies every auto-fixable issue in a single compile pass — so it plugs into VS Code's "Fix All" command and `editor.codeActionsOnSave`.

  Applying a fix re-runs the compiler asking it to apply the relevant fix(es), reprints the result, formats it with prettier, and produces a minimal text edit so the rest of the document is left untouched. Edits are resolved lazily via `codeAction/resolve` (when the client supports it) and the diagnostics compile is shared with validation, so nothing extra is compiled until a fix is actually used.

### Patch Changes

- Updated dependencies [[`e72de5b`](https://github.com/marko-js/language-server/commit/e72de5ba7b6d5478bf6bf62c9400fe2f9c06cbe3)]:
  - @marko/language-tools@2.6.0

## 3.0.5

### Patch Changes

- [`8570e73`](https://github.com/marko-js/language-server/commit/8570e73b357851c2c6ddf66c251249a60db3933e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- Updated dependencies [[`8570e73`](https://github.com/marko-js/language-server/commit/8570e73b357851c2c6ddf66c251249a60db3933e)]:
  - @marko/language-tools@2.5.64

## 3.0.4

### Patch Changes

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes for reference finding and document highlights from tag variables.

- Updated dependencies [[`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1), [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1), [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1), [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1), [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1), [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1)]:
  - @marko/language-tools@2.5.62

## 3.0.3

### Patch Changes

- [#507](https://github.com/marko-js/language-server/pull/507) [`3401932`](https://github.com/marko-js/language-server/commit/3401932f256c3e564e1249316a067b4600f709cc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Detect the `Input` type when it is imported into the module scope (eg `import { Input } from "..."` or `import type { Input } from "..."`) instead of only an inline `interface`/`type` declaration.

- Updated dependencies [[`3401932`](https://github.com/marko-js/language-server/commit/3401932f256c3e564e1249316a067b4600f709cc)]:
  - @marko/language-tools@2.5.61

## 3.0.2

### Patch Changes

- [#500](https://github.com/marko-js/language-server/pull/500) [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix several smaller Windows path handling issues: auto import completion details no longer show absolute paths, go to definition for tags declared in a `marko.json` now jumps to the tag's entry, and tags discovered from npm packages show their package documentation again. Also fix taglib cache invalidation not firing for `marko.json` changes (only `marko-tag.json`) and a stateful regex that could flip the default script language between projects.

- [#500](https://github.com/marko-js/language-server/pull/500) [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix incorrect diagnostic and mapping positions on Windows. File paths are now canonicalized to native separators before script extraction so the generated code (which embeds relative import paths for custom tags) is identical regardless of how the file name was spelled, and extracted snapshot caches now use canonicalized keys so cache eviction works when TypeScript and the file system disagree on path separators.

- [#503](https://github.com/marko-js/language-server/pull/503) [`07f8a15`](https://github.com/marko-js/language-server/commit/07f8a15cdfb0e783c7e30ec6abbd9747e7839acb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue when using the language server with zed editor.

- Updated dependencies [[`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4), [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4)]:
  - @marko/language-tools@2.5.60

## 3.0.1

### Patch Changes

- [#495](https://github.com/marko-js/language-server/pull/495) [`5e05dff`](https://github.com/marko-js/language-server/commit/5e05dffdf0d521cf456b7ba27598c98dc6575185) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer intersection for dynamic tag input types to improve type checking performance.

- Updated dependencies [[`5e05dff`](https://github.com/marko-js/language-server/commit/5e05dffdf0d521cf456b7ba27598c98dc6575185)]:
  - @marko/language-tools@2.5.59

## 3.0.0

### Major Changes

- [#480](https://github.com/marko-js/language-server/pull/480) [`9b1bc18`](https://github.com/marko-js/language-server/commit/9b1bc18f9f29927f5e503f75d539a40b504b5a9a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade to typescript 6.

## 2.1.31

### Patch Changes

- [#474](https://github.com/marko-js/language-server/pull/474) [`f988d10`](https://github.com/marko-js/language-server/commit/f988d10b6940ca8b85c2b535d71f258d9d5a4609) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve dynamic attribute tag typings.

- [#472](https://github.com/marko-js/language-server/pull/472) [`df74e9c`](https://github.com/marko-js/language-server/commit/df74e9c6d9abb7407311e33717191243667585a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor language tooling around script parsing and scope tracking to allow for caching.

- Updated dependencies [[`f988d10`](https://github.com/marko-js/language-server/commit/f988d10b6940ca8b85c2b535d71f258d9d5a4609), [`df74e9c`](https://github.com/marko-js/language-server/commit/df74e9c6d9abb7407311e33717191243667585a1)]:
  - @marko/language-tools@2.5.58

## 2.1.30

### Patch Changes

- [#468](https://github.com/marko-js/language-server/pull/468) [`2572019`](https://github.com/marko-js/language-server/commit/2572019c8a89c606a4504cd5a43dbdf02fe6995a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support bound attribute modifier syntax.

- Updated dependencies [[`2572019`](https://github.com/marko-js/language-server/commit/2572019c8a89c606a4504cd5a43dbdf02fe6995a)]:
  - @marko/language-tools@2.5.57

## 2.1.29

### Patch Changes

- [#465](https://github.com/marko-js/language-server/pull/465) [`d3aa173`](https://github.com/marko-js/language-server/commit/d3aa1733f4fa4263efc822efc1d0b611041893da) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Bound values with types

- Updated dependencies [[`d3aa173`](https://github.com/marko-js/language-server/commit/d3aa1733f4fa4263efc822efc1d0b611041893da)]:
  - @marko/language-tools@2.5.56

## 2.1.28

### Patch Changes

- [#460](https://github.com/marko-js/language-server/pull/460) [`0072196`](https://github.com/marko-js/language-server/commit/0072196d58e1fc414212c9f719547d039adc1fae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade marko, remove babel references.

- Updated dependencies [[`0072196`](https://github.com/marko-js/language-server/commit/0072196d58e1fc414212c9f719547d039adc1fae)]:
  - @marko/language-tools@2.5.55

## 2.1.27

### Patch Changes

- [#456](https://github.com/marko-js/language-server/pull/456) [`0750620`](https://github.com/marko-js/language-server/commit/0750620d26299d6e765aea3bb9d2838d3c2a6bda) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with outputting unnecessary const for native tag codegen.

- Updated dependencies [[`0750620`](https://github.com/marko-js/language-server/commit/0750620d26299d6e765aea3bb9d2838d3c2a6bda)]:
  - @marko/language-tools@2.5.53

## 2.1.26

### Patch Changes

- [#454](https://github.com/marko-js/language-server/pull/454) [`8a76656`](https://github.com/marko-js/language-server/commit/8a766561410e88f472f981aae162218ffd26dae2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align reading own tag variables within body content with the Marko 6 runtime. (Fixes a regression with recursive define tag types).

- Updated dependencies [[`8a76656`](https://github.com/marko-js/language-server/commit/8a766561410e88f472f981aae162218ffd26dae2)]:
  - @marko/language-tools@2.5.52

## 2.1.25

### Patch Changes

- [#452](https://github.com/marko-js/language-server/pull/452) [`14a5679`](https://github.com/marko-js/language-server/commit/14a5679365cff2918eb6828c567dcea562261e51) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure render level errors map back to tag names.

- Updated dependencies [[`14a5679`](https://github.com/marko-js/language-server/commit/14a5679365cff2918eb6828c567dcea562261e51)]:
  - @marko/language-tools@2.5.51

## 2.1.24

### Patch Changes

- [#448](https://github.com/marko-js/language-server/pull/448) [`d90cea6`](https://github.com/marko-js/language-server/commit/d90cea6f268ad5af7e8157b2c83e6a73910e7650) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix define tag tag var hoisting and other type issues.

- Updated dependencies [[`d90cea6`](https://github.com/marko-js/language-server/commit/d90cea6f268ad5af7e8157b2c83e6a73910e7650)]:
  - @marko/language-tools@2.5.50

## 2.1.23

### Patch Changes

- [`a857d7f`](https://github.com/marko-js/language-server/commit/a857d7fe5a4e98e14e5ee23004364480c2a1a24f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix attr tag typing when tag has any type.

- Updated dependencies [[`a857d7f`](https://github.com/marko-js/language-server/commit/a857d7fe5a4e98e14e5ee23004364480c2a1a24f)]:
  - @marko/language-tools@2.5.49

## 2.1.22

### Patch Changes

- [#444](https://github.com/marko-js/language-server/pull/444) [`2337baa`](https://github.com/marko-js/language-server/commit/2337baa2d1e15e3c85e9f07025c746d6d4f16a73) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attr tag types.

- Updated dependencies [[`2337baa`](https://github.com/marko-js/language-server/commit/2337baa2d1e15e3c85e9f07025c746d6d4f16a73)]:
  - @marko/language-tools@2.5.48

## 2.1.21

### Patch Changes

- [#442](https://github.com/marko-js/language-server/pull/442) [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Hoist types from control flow now do not cause the return type of the hoist to be undefined.

- [#442](https://github.com/marko-js/language-server/pull/442) [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align hoist types to match latest Marko 6.

- Updated dependencies [[`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f), [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f)]:
  - @marko/language-tools@2.5.47

## 2.1.20

### Patch Changes

- [#439](https://github.com/marko-js/language-server/pull/439) [`7ac4f33`](https://github.com/marko-js/language-server/commit/7ac4f3326d57a783b88ecd2230b08d17380d648f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with identifier bound attributes in a nested scope.

- Updated dependencies [[`7ac4f33`](https://github.com/marko-js/language-server/commit/7ac4f3326d57a783b88ecd2230b08d17380d648f)]:
  - @marko/language-tools@2.5.46

## 2.1.19

### Patch Changes

- [#437](https://github.com/marko-js/language-server/pull/437) [`de8c189`](https://github.com/marko-js/language-server/commit/de8c189f75e1a8b3f9b271872730b56061890a8d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tag var mutation codegen to be separate from scope handling which fixes an issue where some tags change handlers were not being output.

- [#437](https://github.com/marko-js/language-server/pull/437) [`91da58b`](https://github.com/marko-js/language-server/commit/91da58b17cbe0ce95dc169985060be2153c5cab4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Optimize native tag var codegen.

- Updated dependencies [[`de8c189`](https://github.com/marko-js/language-server/commit/de8c189f75e1a8b3f9b271872730b56061890a8d), [`91da58b`](https://github.com/marko-js/language-server/commit/91da58b17cbe0ce95dc169985060be2153c5cab4)]:
  - @marko/language-tools@2.5.45

## 2.1.18

### Patch Changes

- [#435](https://github.com/marko-js/language-server/pull/435) [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using Marko.Out as a type unless class api.

- [#435](https://github.com/marko-js/language-server/pull/435) [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve scope hoisting types.

- [#435](https://github.com/marko-js/language-server/pull/435) [`26be418`](https://github.com/marko-js/language-server/commit/26be418cf6775ed17e3cf6166416f66c1b514ed2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ignore change handler param types when defined as non function.

- Updated dependencies [[`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5), [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5), [`26be418`](https://github.com/marko-js/language-server/commit/26be418cf6775ed17e3cf6166416f66c1b514ed2)]:
  - @marko/language-tools@2.5.44

## 2.1.17

### Patch Changes

- [#433](https://github.com/marko-js/language-server/pull/433) [`9ba6f1c`](https://github.com/marko-js/language-server/commit/9ba6f1cc0baed5a27489e4927ee0c4a1ae4bf8e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align hoisted tag variable types with marko 6 runtime.

- Updated dependencies [[`9ba6f1c`](https://github.com/marko-js/language-server/commit/9ba6f1cc0baed5a27489e4927ee0c4a1ae4bf8e4)]:
  - @marko/language-tools@2.5.43

## 2.1.16

### Patch Changes

- [#431](https://github.com/marko-js/language-server/pull/431) [`b47d633`](https://github.com/marko-js/language-server/commit/b47d63314b8e627cd9bebed459e00a94c93a9327) Thanks [@LuLaValva](https://github.com/LuLaValva)! - pnpm support when @marko/compiler is a transitive dependency

- Updated dependencies [[`b47d633`](https://github.com/marko-js/language-server/commit/b47d63314b8e627cd9bebed459e00a94c93a9327)]:
  - @marko/language-tools@2.5.42

## 2.1.15

### Patch Changes

- [#425](https://github.com/marko-js/language-server/pull/425) [`6c4cbda`](https://github.com/marko-js/language-server/commit/6c4cbda7d170f7f9880c8be4ec22062ad6c85ac8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tags api interop support.

- Updated dependencies [[`6c4cbda`](https://github.com/marko-js/language-server/commit/6c4cbda7d170f7f9880c8be4ec22062ad6c85ac8)]:
  - @marko/language-tools@2.5.41

## 2.1.14

### Patch Changes

- [#423](https://github.com/marko-js/language-server/pull/423) [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Relax restrictions on rendering unknown templates.

- [#423](https://github.com/marko-js/language-server/pull/423) [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Only type check script tag body when in tags api.

- Updated dependencies [[`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae), [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae)]:
  - @marko/language-tools@2.5.40

## 2.1.13

### Patch Changes

- [#421](https://github.com/marko-js/language-server/pull/421) [`f201739`](https://github.com/marko-js/language-server/commit/f201739f703c8c3f314d6a2cdf3f1f1aa4471866) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with generics applied to external component files.

- Updated dependencies [[`f201739`](https://github.com/marko-js/language-server/commit/f201739f703c8c3f314d6a2cdf3f1f1aa4471866)]:
  - @marko/language-tools@2.5.39

## 2.1.12

### Patch Changes

- [#418](https://github.com/marko-js/language-server/pull/418) [`67ae86c`](https://github.com/marko-js/language-server/commit/67ae86c463c23c79752ca839bd6dd93ff7884844) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure component file imports are always normalized.

- Updated dependencies [[`67ae86c`](https://github.com/marko-js/language-server/commit/67ae86c463c23c79752ca839bd6dd93ff7884844)]:
  - @marko/language-tools@2.5.38

## 2.1.11

### Patch Changes

- [`9680503`](https://github.com/marko-js/language-server/commit/96805033325b3a73a8a53b01c249ee2085fe4bca) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bump language tools version.

## 2.1.10

### Patch Changes

- [#413](https://github.com/marko-js/language-server/pull/413) [`1936e3c`](https://github.com/marko-js/language-server/commit/1936e3c1fe3c36fc8c1069a0cbb3a6744b60406b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure component.js file types are always a Marko.Component.

- Updated dependencies [[`1936e3c`](https://github.com/marko-js/language-server/commit/1936e3c1fe3c36fc8c1069a0cbb3a6744b60406b)]:
  - @marko/language-tools@2.5.36

## 2.1.9

### Patch Changes

- [#411](https://github.com/marko-js/language-server/pull/411) [`c0357a1`](https://github.com/marko-js/language-server/commit/c0357a1b22a6f7a70e6603699af82ff6139b94ba) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with d.marko generation for jsdoc Marko files with an external component file.

- Updated dependencies [[`c0357a1`](https://github.com/marko-js/language-server/commit/c0357a1b22a6f7a70e6603699af82ff6139b94ba)]:
  - @marko/language-tools@2.5.35

## 2.1.8

### Patch Changes

- [#410](https://github.com/marko-js/language-server/pull/410) [`d46a5ee`](https://github.com/marko-js/language-server/commit/d46a5eeb831b0a05aed662291c145615f7e93790) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issues with types after a bound attribute.

- [#407](https://github.com/marko-js/language-server/pull/407) [`9f4ffe6`](https://github.com/marko-js/language-server/commit/9f4ffe6b04df6c3451a85c16b9ae8af9a4a0a2c7) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Add until attribute to for

- Updated dependencies [[`d46a5ee`](https://github.com/marko-js/language-server/commit/d46a5eeb831b0a05aed662291c145615f7e93790), [`9f4ffe6`](https://github.com/marko-js/language-server/commit/9f4ffe6b04df6c3451a85c16b9ae8af9a4a0a2c7)]:
  - @marko/language-tools@2.5.34

## 2.1.7

### Patch Changes

- [#405](https://github.com/marko-js/language-server/pull/405) [`2e4c2d6`](https://github.com/marko-js/language-server/commit/2e4c2d6f4c4da7919bdb66c6702df5d4809b3279) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow falsy values for <return> tag

- Updated dependencies [[`2e4c2d6`](https://github.com/marko-js/language-server/commit/2e4c2d6f4c4da7919bdb66c6702df5d4809b3279)]:
  - @marko/language-tools@2.5.33

## 2.1.6

### Patch Changes

- [#402](https://github.com/marko-js/language-server/pull/402) [`1935f6d`](https://github.com/marko-js/language-server/commit/1935f6d720f2a9e5bd0d2832e0516959cbbf6340) Thanks [@kanashimia](https://github.com/kanashimia)! - Fix broken types in standalone language server

## 2.1.5

### Patch Changes

- [#400](https://github.com/marko-js/language-server/pull/400) [`41346af`](https://github.com/marko-js/language-server/commit/41346af504380f2b0ccf60939eef42b5b99fdf58) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

## 2.1.4

### Patch Changes

- [#398](https://github.com/marko-js/language-server/pull/398) [`70bb404`](https://github.com/marko-js/language-server/commit/70bb404acd0d5578543d7a4f96d585b5a372d6f2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix if tag scope hoisting.

- Updated dependencies [[`70bb404`](https://github.com/marko-js/language-server/commit/70bb404acd0d5578543d7a4f96d585b5a372d6f2)]:
  - @marko/language-tools@2.5.32

## 2.1.3

### Patch Changes

- [#395](https://github.com/marko-js/language-server/pull/395) [`5650739`](https://github.com/marko-js/language-server/commit/56507393b51303b4fab44bc58b4243bf206a4c54) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve scope hoisting types.

- [#395](https://github.com/marko-js/language-server/pull/395) [`a2dcef2`](https://github.com/marko-js/language-server/commit/a2dcef201731e62c0e6ef9ce4c0c4d2134590b1b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid applying component class generics in generated tags api types.

- Updated dependencies [[`5650739`](https://github.com/marko-js/language-server/commit/56507393b51303b4fab44bc58b4243bf206a4c54), [`a2dcef2`](https://github.com/marko-js/language-server/commit/a2dcef201731e62c0e6ef9ce4c0c4d2134590b1b)]:
  - @marko/language-tools@2.5.31

## 2.1.2

### Patch Changes

- [#392](https://github.com/marko-js/language-server/pull/392) [`ca1a4b5`](https://github.com/marko-js/language-server/commit/ca1a4b54177d257340c7a453651589ac0df07d1a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

- Updated dependencies [[`ca1a4b5`](https://github.com/marko-js/language-server/commit/ca1a4b54177d257340c7a453651589ac0df07d1a)]:
  - @marko/language-tools@2.5.30

## 2.1.1

### Patch Changes

- [#391](https://github.com/marko-js/language-server/pull/391) [`4a09275`](https://github.com/marko-js/language-server/commit/4a0927539002d0f8abe4b07b201ec0b9f9408920) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix multi level scope hoisting types.

- Updated dependencies [[`9930a45`](https://github.com/marko-js/language-server/commit/9930a457c02601e09d3180ea0399cbc18c19446e), [`4a09275`](https://github.com/marko-js/language-server/commit/4a0927539002d0f8abe4b07b201ec0b9f9408920)]:
  - @marko/language-tools@2.5.29

## 2.1.0

### Minor Changes

- [#382](https://github.com/marko-js/language-server/pull/382) [`c07193e`](https://github.com/marko-js/language-server/commit/c07193e935ea112b64a9da013efb6bb81e839279) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add generateTrace api.

## 2.0.3

### Patch Changes

- [#380](https://github.com/marko-js/language-server/pull/380) [`f3abd99`](https://github.com/marko-js/language-server/commit/f3abd992e17d005881b2cb6ff676582a3be3b854) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where overwritten native tags were not getting the correct types.

- Updated dependencies [[`f3abd99`](https://github.com/marko-js/language-server/commit/f3abd992e17d005881b2cb6ff676582a3be3b854)]:
  - @marko/language-tools@2.5.27

## 2.0.2

### Patch Changes

- [#378](https://github.com/marko-js/language-server/pull/378) [`ef455c3`](https://github.com/marko-js/language-server/commit/ef455c3b1da6d2dbd1a315d5721cf166038ec758) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix return api overloads for tags api components.

- Updated dependencies [[`ef455c3`](https://github.com/marko-js/language-server/commit/ef455c3b1da6d2dbd1a315d5721cf166038ec758)]:
  - @marko/language-tools@2.5.26

## 2.0.1

### Patch Changes

- [#376](https://github.com/marko-js/language-server/pull/376) [`01c4053`](https://github.com/marko-js/language-server/commit/01c40539c1a86540736bf7bd33a051a56affe7fe) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bump package dependencies.

- Updated dependencies [[`01c4053`](https://github.com/marko-js/language-server/commit/01c40539c1a86540736bf7bd33a051a56affe7fe)]:
  - @marko/language-tools@2.5.25

## 2.0.0

### Major Changes

- [#374](https://github.com/marko-js/language-server/pull/374) [`ab7e60f`](https://github.com/marko-js/language-server/commit/ab7e60facddd1fc598e6f0dea3888ed0693605f6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve import tag shorthand regexp false positives.

## 1.4.26

### Patch Changes

- [#372](https://github.com/marko-js/language-server/pull/372) [`bb1206e`](https://github.com/marko-js/language-server/commit/bb1206e8fa0ea1e3986fc4fecfe12999ee0fd92f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support resolving tag import shorthands in typescript files.

## 1.4.25

### Patch Changes

- [#370](https://github.com/marko-js/language-server/pull/370) [`985e4f1`](https://github.com/marko-js/language-server/commit/985e4f13c1bd17ab4beea4bb4146801004769d4d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve typings for tag parameters.

- Updated dependencies [[`985e4f1`](https://github.com/marko-js/language-server/commit/985e4f13c1bd17ab4beea4bb4146801004769d4d)]:
  - @marko/language-tools@2.5.24

## 1.4.24

### Patch Changes

- [#365](https://github.com/marko-js/language-server/pull/365) [`1fc5558`](https://github.com/marko-js/language-server/commit/1fc555848bbed07ca8c15967cbedd7433cca547b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update caches to be based on translator resolved path instead of compiler path.

- Updated dependencies [[`1fc5558`](https://github.com/marko-js/language-server/commit/1fc555848bbed07ca8c15967cbedd7433cca547b)]:
  - @marko/language-tools@2.5.23

## 1.4.23

### Patch Changes

- [#361](https://github.com/marko-js/language-server/pull/361) [`9b54683`](https://github.com/marko-js/language-server/commit/9b546832e7fcc44fc68fff1fb658a790403ab7f9) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type stub issue

- Updated dependencies [[`9b54683`](https://github.com/marko-js/language-server/commit/9b546832e7fcc44fc68fff1fb658a790403ab7f9)]:
  - @marko/language-tools@2.5.22

## 1.4.22

### Patch Changes

- [#359](https://github.com/marko-js/language-server/pull/359) [`31106f0`](https://github.com/marko-js/language-server/commit/31106f055243697697763b06bd26700da04e1924) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure empty tag name types default to "div".

- Updated dependencies [[`31106f0`](https://github.com/marko-js/language-server/commit/31106f055243697697763b06bd26700da04e1924)]:
  - @marko/language-tools@2.5.21

## 1.4.21

### Patch Changes

- [#357](https://github.com/marko-js/language-server/pull/357) [`9e243c1`](https://github.com/marko-js/language-server/commit/9e243c1c6013e65b0ee1776ac6c38dae1059b191) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix TS for `<for of>` loops

- Updated dependencies [[`9e243c1`](https://github.com/marko-js/language-server/commit/9e243c1c6013e65b0ee1776ac6c38dae1059b191)]:
  - @marko/language-tools@2.5.20

## 1.4.20

### Patch Changes

- [#351](https://github.com/marko-js/language-server/pull/351) [`aa8d9d5`](https://github.com/marko-js/language-server/commit/aa8d9d5ae7b9bfb36741d53ad1ecf9179fa6aa8a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix HTML comments that contain `*/`

- [#353](https://github.com/marko-js/language-server/pull/353) [`4e3d8b8`](https://github.com/marko-js/language-server/commit/4e3d8b84e2f0461c6b3706aa265b6552b51848c5) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix semicolon bug

- Updated dependencies [[`aa8d9d5`](https://github.com/marko-js/language-server/commit/aa8d9d5ae7b9bfb36741d53ad1ecf9179fa6aa8a), [`4e3d8b8`](https://github.com/marko-js/language-server/commit/4e3d8b84e2f0461c6b3706aa265b6552b51848c5)]:
  - @marko/language-tools@2.5.19

## 1.4.19

### Patch Changes

- [#349](https://github.com/marko-js/language-server/pull/349) [`4ec0467`](https://github.com/marko-js/language-server/commit/4ec0467ab39b7ea8309535860149194ded45ed68) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix tag vars in unreachable bodies

- Updated dependencies [[`4ec0467`](https://github.com/marko-js/language-server/commit/4ec0467ab39b7ea8309535860149194ded45ed68)]:
  - @marko/language-tools@2.5.18

## 1.4.18

### Patch Changes

- [#346](https://github.com/marko-js/language-server/pull/346) [`71b049b`](https://github.com/marko-js/language-server/commit/71b049b5ab573aab953b58799fcbcbe3babbde6a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - A11y liter: remove false positives for empty-heading rule

- [#348](https://github.com/marko-js/language-server/pull/348) [`70494a1`](https://github.com/marko-js/language-server/commit/70494a14fbcb61c69e8ba740718d6c70000c1b61) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix setters to tag vars in parent scopes in presence of tag params

- Updated dependencies [[`71b049b`](https://github.com/marko-js/language-server/commit/71b049b5ab573aab953b58799fcbcbe3babbde6a), [`70494a1`](https://github.com/marko-js/language-server/commit/70494a14fbcb61c69e8ba740718d6c70000c1b61)]:
  - @marko/language-tools@2.5.17

## 1.4.17

### Patch Changes

- [#344](https://github.com/marko-js/language-server/pull/344) [`ed43a8d`](https://github.com/marko-js/language-server/commit/ed43a8d40cdac6c9e8f5511e7daf74d480c190fb) Thanks [@rturnq](https://github.com/rturnq)! - Ignore types for non-Marko templates to remove errors for missing types

- Updated dependencies [[`ed43a8d`](https://github.com/marko-js/language-server/commit/ed43a8d40cdac6c9e8f5511e7daf74d480c190fb)]:
  - @marko/language-tools@2.5.16

## 1.4.16

### Patch Changes

- [#342](https://github.com/marko-js/language-server/pull/342) [`263a8f5`](https://github.com/marko-js/language-server/commit/263a8f56fa1d2ae169a6aa8760308c508bd27d2e) Thanks [@rturnq](https://github.com/rturnq)! - Reduce recursion in complex input types to prevent excessive depth errors

- Updated dependencies [[`263a8f5`](https://github.com/marko-js/language-server/commit/263a8f56fa1d2ae169a6aa8760308c508bd27d2e)]:
  - @marko/language-tools@2.5.15

## 1.4.15

### Patch Changes

- [#340](https://github.com/marko-js/language-server/pull/340) [`4607c2d`](https://github.com/marko-js/language-server/commit/4607c2d476bf756a8b7d6f128d9ffffb1673e5d8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where tag var mutations at multiple levels were causing higher levels to be non writable.

- Updated dependencies [[`4607c2d`](https://github.com/marko-js/language-server/commit/4607c2d476bf756a8b7d6f128d9ffffb1673e5d8)]:
  - @marko/language-tools@2.5.14

## 1.4.14

### Patch Changes

- [#338](https://github.com/marko-js/language-server/pull/338) [`7226d59`](https://github.com/marko-js/language-server/commit/7226d5922e4c61e367e9e1fad2625fb836170a75) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid outputting `component` related code when targeting tags api.

- Updated dependencies [[`7226d59`](https://github.com/marko-js/language-server/commit/7226d5922e4c61e367e9e1fad2625fb836170a75)]:
  - @marko/language-tools@2.5.13

## 1.4.13

### Patch Changes

- [#336](https://github.com/marko-js/language-server/pull/336) [`a4954b6`](https://github.com/marko-js/language-server/commit/a4954b67084889e8eaf3841aa504237bf6e70036) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type narrowing for attr tags, reducing need for `as const`

- Updated dependencies [[`a4954b6`](https://github.com/marko-js/language-server/commit/a4954b67084889e8eaf3841aa504237bf6e70036)]:
  - @marko/language-tools@2.5.12

## 1.4.12

### Patch Changes

- [#334](https://github.com/marko-js/language-server/pull/334) [`b87f4b2`](https://github.com/marko-js/language-server/commit/b87f4b2970c02c1e84cdc0d688eca4fcb3523e96) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix some flawed boolean logic

- Updated dependencies [[`b87f4b2`](https://github.com/marko-js/language-server/commit/b87f4b2970c02c1e84cdc0d688eca4fcb3523e96)]:
  - @marko/language-tools@2.5.11

## 1.4.11

### Patch Changes

- [#332](https://github.com/marko-js/language-server/pull/332) [`f21cfe4`](https://github.com/marko-js/language-server/commit/f21cfe40011b6d706d3890546d69d75a4f927545) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix TypeScript for nested attribute tags in for-of loops

- Updated dependencies [[`f21cfe4`](https://github.com/marko-js/language-server/commit/f21cfe40011b6d706d3890546d69d75a4f927545)]:
  - @marko/language-tools@2.5.10

## 1.4.10

### Patch Changes

- [#330](https://github.com/marko-js/language-server/pull/330) [`808a3b5`](https://github.com/marko-js/language-server/commit/808a3b5b4b6c02926066465e348cab0ec18d5798) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve fallback for dynamic tag.

- Updated dependencies [[`808a3b5`](https://github.com/marko-js/language-server/commit/808a3b5b4b6c02926066465e348cab0ec18d5798)]:
  - @marko/language-tools@2.5.9

## 1.4.9

### Patch Changes

- [#328](https://github.com/marko-js/language-server/pull/328) [`091726b`](https://github.com/marko-js/language-server/commit/091726b9f6347e5c27284c12ecdfcf6e319f3f13) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attribute tag type generation and completions.

- Updated dependencies [[`091726b`](https://github.com/marko-js/language-server/commit/091726b9f6347e5c27284c12ecdfcf6e319f3f13)]:
  - @marko/language-tools@2.5.8

## 1.4.8

### Patch Changes

- [#326](https://github.com/marko-js/language-server/pull/326) [`b65c79b`](https://github.com/marko-js/language-server/commit/b65c79bd5afb960129a00d1455048d51a5d9800a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix type issue in the internal language tool types.

- Updated dependencies [[`b65c79b`](https://github.com/marko-js/language-server/commit/b65c79bd5afb960129a00d1455048d51a5d9800a)]:
  - @marko/language-tools@2.5.7

## 1.4.7

### Patch Changes

- [#324](https://github.com/marko-js/language-server/pull/324) [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve body content processing for tags api.

- [#324](https://github.com/marko-js/language-server/pull/324) [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve repeated attribute tag processing.

- Updated dependencies [[`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5), [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5)]:
  - @marko/language-tools@2.5.6

## 1.4.6

### Patch Changes

- [#322](https://github.com/marko-js/language-server/pull/322) [`c99ca6c`](https://github.com/marko-js/language-server/commit/c99ca6c448da7ed5adbe260752856efd53fb4353) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve `<for>` tag codegen and types.

- Updated dependencies [[`c99ca6c`](https://github.com/marko-js/language-server/commit/c99ca6c448da7ed5adbe260752856efd53fb4353)]:
  - @marko/language-tools@2.5.5

## 1.4.5

### Patch Changes

- [#320](https://github.com/marko-js/language-server/pull/320) [`b806534`](https://github.com/marko-js/language-server/commit/b806534db87002674dcf56141876b0953e52b350) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade all deps.

- Updated dependencies [[`b806534`](https://github.com/marko-js/language-server/commit/b806534db87002674dcf56141876b0953e52b350)]:
  - @marko/language-tools@2.5.4

## 1.4.4

### Patch Changes

- [#318](https://github.com/marko-js/language-server/pull/318) [`712cf2c`](https://github.com/marko-js/language-server/commit/712cf2c3d1244fd726f100eba9a82ec7159dd392) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade prettier-plugin-marko to fix script tag printing.

## 1.4.3

### Patch Changes

- [#316](https://github.com/marko-js/language-server/pull/316) [`11f8953`](https://github.com/marko-js/language-server/commit/11f89532b330e31621cbbc6fe5bda11e0128788d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Allow await inside script tags.

- Updated dependencies [[`11f8953`](https://github.com/marko-js/language-server/commit/11f89532b330e31621cbbc6fe5bda11e0128788d)]:
  - @marko/language-tools@2.5.3

## 1.4.2

### Patch Changes

- [#314](https://github.com/marko-js/language-server/pull/314) [`a839384`](https://github.com/marko-js/language-server/commit/a8393841d60a29341e3c2854378246e653c1749f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure script tags are only processed as javascript when they contain no other attributes or placeholders in the body content.

- Updated dependencies [[`a839384`](https://github.com/marko-js/language-server/commit/a8393841d60a29341e3c2854378246e653c1749f)]:
  - @marko/language-tools@2.5.2

## 1.4.1

### Patch Changes

- [#311](https://github.com/marko-js/language-server/pull/311) [`7019798`](https://github.com/marko-js/language-server/commit/701979852ae652bb4afc0aff62dc46638d795606) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix catastrophic backtracking in some regexps.

- Updated dependencies [[`7019798`](https://github.com/marko-js/language-server/commit/701979852ae652bb4afc0aff62dc46638d795606)]:
  - @marko/language-tools@2.5.1

## 1.4.0

### Minor Changes

- [#309](https://github.com/marko-js/language-server/pull/309) [`6f91eec`](https://github.com/marko-js/language-server/commit/6f91eec8bde53e62f833faf56ad31db84b4d8288) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Include script tag contents in script output.

### Patch Changes

- [#309](https://github.com/marko-js/language-server/pull/309) [`d51d086`](https://github.com/marko-js/language-server/commit/d51d086bc8b69219016546e913c1dd1aff02f0a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add highlighting for html-script and html-style tags.

- Updated dependencies [[`d51d086`](https://github.com/marko-js/language-server/commit/d51d086bc8b69219016546e913c1dd1aff02f0a1), [`6f91eec`](https://github.com/marko-js/language-server/commit/6f91eec8bde53e62f833faf56ad31db84b4d8288)]:
  - @marko/language-tools@2.5.0

## 1.3.11

### Patch Changes

- [#307](https://github.com/marko-js/language-server/pull/307) [`38b62ec`](https://github.com/marko-js/language-server/commit/38b62ecfd5d3b444772194e8dbeae216f1c617f2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update core tag names to align with Marko 6.

- Updated dependencies [[`38b62ec`](https://github.com/marko-js/language-server/commit/38b62ecfd5d3b444772194e8dbeae216f1c617f2)]:
  - @marko/language-tools@2.4.8

## 1.3.10

### Patch Changes

- [#305](https://github.com/marko-js/language-server/pull/305) [`2414702`](https://github.com/marko-js/language-server/commit/241470257cead224f48ab7e2b533c858de3dccc1) Thanks [@LuLaValva](https://github.com/LuLaValva)! - `client` and `server` statements, `satisfies` keyword, explicit type annotations on `let`

- Updated dependencies [[`2414702`](https://github.com/marko-js/language-server/commit/241470257cead224f48ab7e2b533c858de3dccc1)]:
  - @marko/language-tools@2.4.7

## 1.3.9

### Patch Changes

- [#304](https://github.com/marko-js/language-server/pull/304) [`f3ca04a`](https://github.com/marko-js/language-server/commit/f3ca04a36216a5484bb972acb1b19f3cc54ca367) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update deps.

- [#302](https://github.com/marko-js/language-server/pull/302) [`6d2ceb9`](https://github.com/marko-js/language-server/commit/6d2ceb9a4ad3b8e8c8e4b401b16bbbf8ae3e8d15) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Remove false positive for aria-prohibited-attr rule

- Updated dependencies [[`124ad10`](https://github.com/marko-js/language-server/commit/124ad10b8ccc05c716e727fff2eacf83b320520d), [`f3ca04a`](https://github.com/marko-js/language-server/commit/f3ca04a36216a5484bb972acb1b19f3cc54ca367)]:
  - @marko/language-tools@2.4.6

## 1.3.8

### Patch Changes

- [#298](https://github.com/marko-js/language-server/pull/298) [`6fc8f8d`](https://github.com/marko-js/language-server/commit/6fc8f8de8695245e007a77ad0807174f873cbdaf) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix dependency issue

## 1.3.7

### Patch Changes

- [#295](https://github.com/marko-js/language-server/pull/295) [`b6c4578`](https://github.com/marko-js/language-server/commit/b6c45780de08cee5d18115aa892e2e40b069d4f0) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Improve type inference for repeated attr tags

## 1.3.6

### Patch Changes

- [#292](https://github.com/marko-js/language-server/pull/292) [`f46beb1`](https://github.com/marko-js/language-server/commit/f46beb15c36450a8e7f7b61edfc3db6738c6bc32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- Updated dependencies [[`f46beb1`](https://github.com/marko-js/language-server/commit/f46beb15c36450a8e7f7b61edfc3db6738c6bc32)]:
  - @marko/language-tools@2.4.5

## 1.3.5

### Patch Changes

- [#290](https://github.com/marko-js/language-server/pull/290) [`9c5ad9b`](https://github.com/marko-js/language-server/commit/9c5ad9b9dd7e6944079f98e8e6ec804b00a8dd3d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

- Updated dependencies [[`9c5ad9b`](https://github.com/marko-js/language-server/commit/9c5ad9b9dd7e6944079f98e8e6ec804b00a8dd3d)]:
  - @marko/language-tools@2.4.4

## 1.3.4

### Patch Changes

- [#288](https://github.com/marko-js/language-server/pull/288) [`bfbdd4b`](https://github.com/marko-js/language-server/commit/bfbdd4b18c28ce77ec62f51a6646f6fc42c613c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps

- Updated dependencies [[`bfbdd4b`](https://github.com/marko-js/language-server/commit/bfbdd4b18c28ce77ec62f51a6646f6fc42c613c1)]:
  - @marko/language-tools@2.4.3

## 1.3.3

### Patch Changes

- [#286](https://github.com/marko-js/language-server/pull/286) [`f585449`](https://github.com/marko-js/language-server/commit/f585449654947fe82fb0a56cc4e8a443589e574c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Revert change to renderBody codegen which caused a regression with the `<await>` tag.

- Updated dependencies [[`f585449`](https://github.com/marko-js/language-server/commit/f585449654947fe82fb0a56cc4e8a443589e574c)]:
  - @marko/language-tools@2.4.2

## 1.3.2

### Patch Changes

- [#284](https://github.com/marko-js/language-server/pull/284) [`f2f3c2c`](https://github.com/marko-js/language-server/commit/f2f3c2cb03d07052e78315ad3a0c43fa33a1828e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type errors with nested conditional change

- Updated dependencies [[`f2f3c2c`](https://github.com/marko-js/language-server/commit/f2f3c2cb03d07052e78315ad3a0c43fa33a1828e)]:
  - @marko/language-tools@2.4.1

## 1.3.1

### Patch Changes

- [#276](https://github.com/marko-js/language-server/pull/276) [`c0ca744`](https://github.com/marko-js/language-server/commit/c0ca74408aae63045eec9603fe7a186387b2bdbe) Thanks [@saiponnada](https://github.com/saiponnada)! - fix(axe-core): disabled experimental rules

## 1.3.0

### Minor Changes

- [#281](https://github.com/marko-js/language-server/pull/281) [`aff5f68`](https://github.com/marko-js/language-server/commit/aff5f68db713660665149e266b6d19ac9d658d84) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align attribute tag type generation with new types from Marko core.

### Patch Changes

- [#277](https://github.com/marko-js/language-server/pull/277) [`2f0f701`](https://github.com/marko-js/language-server/commit/2f0f70142b6abd6a6f58991babf578dc7c621a99) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow type narrowing when attr tags are in for loops

- [#279](https://github.com/marko-js/language-server/pull/279) [`2ad9437`](https://github.com/marko-js/language-server/commit/2ad943706818e3a02229b478544c67a38c54f922) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps, fix issues related to recent typescript changes.

- [#279](https://github.com/marko-js/language-server/pull/279) [`aefe17d`](https://github.com/marko-js/language-server/commit/aefe17de52172078bfe611a4b6c065a1530a822e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update local variable tag name interpolation to align with Marko 6 and only support PascalCase identifiers.

- [#280](https://github.com/marko-js/language-server/pull/280) [`abbb30a`](https://github.com/marko-js/language-server/commit/abbb30ae2343aa46e8c9d10040e9082ad4b32cea) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align tag arguments type generation with Marko 6.

- Updated dependencies [[`2f0f701`](https://github.com/marko-js/language-server/commit/2f0f70142b6abd6a6f58991babf578dc7c621a99), [`2ad9437`](https://github.com/marko-js/language-server/commit/2ad943706818e3a02229b478544c67a38c54f922), [`aefe17d`](https://github.com/marko-js/language-server/commit/aefe17de52172078bfe611a4b6c065a1530a822e), [`abbb30a`](https://github.com/marko-js/language-server/commit/abbb30ae2343aa46e8c9d10040e9082ad4b32cea), [`aff5f68`](https://github.com/marko-js/language-server/commit/aff5f68db713660665149e266b6d19ac9d658d84)]:
  - @marko/language-tools@2.4.0

## 1.2.1

### Patch Changes

- [#273](https://github.com/marko-js/language-server/pull/273) [`6f1932f`](https://github.com/marko-js/language-server/commit/6f1932f438dc80efc607c3e258ff2ba9c3f696f7) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Ignore modifiers in html extractor

- Updated dependencies [[`6f1932f`](https://github.com/marko-js/language-server/commit/6f1932f438dc80efc607c3e258ff2ba9c3f696f7)]:
  - @marko/language-tools@2.3.1

## 1.2.0

### Minor Changes

- [#264](https://github.com/marko-js/language-server/pull/264) [`44cddf7`](https://github.com/marko-js/language-server/commit/44cddf78022568e74c9f4794278de804c925f93e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow formatting with forced mode

### Patch Changes

- [#266](https://github.com/marko-js/language-server/pull/266) [`7dfe34c`](https://github.com/marko-js/language-server/commit/7dfe34c155aa739d2b14bbcb5f3e965ef3100866) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix rootDir

- Updated dependencies [[`44cddf7`](https://github.com/marko-js/language-server/commit/44cddf78022568e74c9f4794278de804c925f93e)]:
  - @marko/language-tools@2.3.0

## 1.1.20

### Patch Changes

- [#262](https://github.com/marko-js/language-server/pull/262) [`521a0da`](https://github.com/marko-js/language-server/commit/521a0da14c4dddec61ab324972b6764a60714b9e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with typescript output when using static attr tags, dynamic attr tags and a renderBody all together.

- Updated dependencies [[`521a0da`](https://github.com/marko-js/language-server/commit/521a0da14c4dddec61ab324972b6764a60714b9e)]:
  - @marko/language-tools@2.2.6

## 1.1.19

### Patch Changes

- [#258](https://github.com/marko-js/language-server/pull/258) [`b7c4fe8`](https://github.com/marko-js/language-server/commit/b7c4fe8e0cbc4c38788073c36681a4038f3f0afe) Thanks [@LuLaValva](https://github.com/LuLaValva)! - prevent $signal from being declared but never read

- Updated dependencies [[`b7c4fe8`](https://github.com/marko-js/language-server/commit/b7c4fe8e0cbc4c38788073c36681a4038f3f0afe)]:
  - @marko/language-tools@2.2.5

## 1.1.18

### Patch Changes

- [#255](https://github.com/marko-js/language-server/pull/255) [`7580d1d`](https://github.com/marko-js/language-server/commit/7580d1d7ffde619ba33f9bfd295c0e67e295d9c3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update dependencies.

- Updated dependencies [[`4a90968`](https://github.com/marko-js/language-server/commit/4a90968ae6ab45c4506778666c4fab35797150fe), [`7580d1d`](https://github.com/marko-js/language-server/commit/7580d1d7ffde619ba33f9bfd295c0e67e295d9c3)]:
  - @marko/language-tools@2.2.4

## 1.1.17

### Patch Changes

- [#251](https://github.com/marko-js/language-server/pull/251) [`26e6d44`](https://github.com/marko-js/language-server/commit/26e6d44806c7fdee98a4c2a83eac35a94654189b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid loading babel config files when validating documents.

- [#251](https://github.com/marko-js/language-server/pull/251) [`1a614e7`](https://github.com/marko-js/language-server/commit/1a614e7ed24006010087ad02ce92c88fb5414f43) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update dependencies

- [#251](https://github.com/marko-js/language-server/pull/251) [`36a769c`](https://github.com/marko-js/language-server/commit/36a769cbf8c81caa7a22cce9b22b5688c9a0950a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Only inject component method completions for event handler attributes. Fixes issue with `no-update-if` directive.

- Updated dependencies [[`1a614e7`](https://github.com/marko-js/language-server/commit/1a614e7ed24006010087ad02ce92c88fb5414f43), [`36a769c`](https://github.com/marko-js/language-server/commit/36a769cbf8c81caa7a22cce9b22b5688c9a0950a)]:
  - @marko/language-tools@2.2.3

## 1.1.16

### Patch Changes

- [#248](https://github.com/marko-js/language-server/pull/248) [`64478f6`](https://github.com/marko-js/language-server/commit/64478f68cbf216a8eb27153bf2f8eab61a61dfc2) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix regex for component filenames

- Updated dependencies [[`64478f6`](https://github.com/marko-js/language-server/commit/64478f68cbf216a8eb27153bf2f8eab61a61dfc2)]:
  - @marko/language-tools@2.2.2

## 1.1.15

### Patch Changes

- [#244](https://github.com/marko-js/language-server/pull/244) [`8132732`](https://github.com/marko-js/language-server/commit/813273297542cf1bcedb7a003fa8848a350ffea3) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix types for imported d.marko files

- [#243](https://github.com/marko-js/language-server/pull/243) [`6ea5808`](https://github.com/marko-js/language-server/commit/6ea580828a7b3b88bdc2b0500fa70d8c893e185b) Thanks [@LuLaValva](https://github.com/LuLaValva)! - remove false positive from axe

- Updated dependencies [[`8132732`](https://github.com/marko-js/language-server/commit/813273297542cf1bcedb7a003fa8848a350ffea3)]:
  - @marko/language-tools@2.2.1

## 1.1.14

### Patch Changes

- [#237](https://github.com/marko-js/language-server/pull/237) [`a59b23d`](https://github.com/marko-js/language-server/commit/a59b23da89ce721dad3d1529d4894362861f7698) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where mtc was striping `Input` type if it was an empty interface with an extends clause.

- [#237](https://github.com/marko-js/language-server/pull/237) [`b0f43ce`](https://github.com/marko-js/language-server/commit/b0f43ce0a2bda2b80f98ef55d2d3346f12b9f960) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Correctly resolve ts errors related to Symbol.iterator in the template.

- Updated dependencies [[`a59b23d`](https://github.com/marko-js/language-server/commit/a59b23da89ce721dad3d1529d4894362861f7698), [`b0f43ce`](https://github.com/marko-js/language-server/commit/b0f43ce0a2bda2b80f98ef55d2d3346f12b9f960)]:
  - @marko/language-tools@2.1.11

## 1.1.13

### Patch Changes

- [#235](https://github.com/marko-js/language-server/pull/235) [`4524d4c`](https://github.com/marko-js/language-server/commit/4524d4cb3ce2882c14913dd8e4847de1c013543c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Surface errors from default export at the top of the Marko file.

- Updated dependencies [[`4524d4c`](https://github.com/marko-js/language-server/commit/4524d4cb3ce2882c14913dd8e4847de1c013543c)]:
  - @marko/language-tools@2.1.10

## 1.1.12

### Patch Changes

- [#233](https://github.com/marko-js/language-server/pull/233) [`05bff91`](https://github.com/marko-js/language-server/commit/05bff9172afea4a3beedd6440a6c8532ef03591b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with extracted script code debug command.

## 1.1.11

### Patch Changes

- [#229](https://github.com/marko-js/language-server/pull/229) [`6c7e1a9`](https://github.com/marko-js/language-server/commit/6c7e1a97d3177411d7a4145d634da999c50748bd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add `by` attribute types for `<for>` tag.

- Updated dependencies [[`6c7e1a9`](https://github.com/marko-js/language-server/commit/6c7e1a97d3177411d7a4145d634da999c50748bd)]:
  - @marko/language-tools@2.1.8

## 1.1.10

### Patch Changes

- [#226](https://github.com/marko-js/language-server/pull/226) [`bca7c20`](https://github.com/marko-js/language-server/commit/bca7c20c7b3f17ff5e93049e762bc7d215a12f23) Thanks [@LuLaValva](https://github.com/LuLaValva)! - add new rule filter to a11y linter

## 1.1.9

### Patch Changes

- [#221](https://github.com/marko-js/language-server/pull/221) [`f2646bd`](https://github.com/marko-js/language-server/commit/f2646bd4be9e2fa3f5ab5a05737b9d233d64943a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Improve axe-core linter

- [#224](https://github.com/marko-js/language-server/pull/224) [`a60e2f9`](https://github.com/marko-js/language-server/commit/a60e2f9297f63730235cc84b8f592156141f0801) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade package dependencies

- Updated dependencies [[`f2646bd`](https://github.com/marko-js/language-server/commit/f2646bd4be9e2fa3f5ab5a05737b9d233d64943a), [`a60e2f9`](https://github.com/marko-js/language-server/commit/a60e2f9297f63730235cc84b8f592156141f0801)]:
  - @marko/language-tools@2.1.7

## 1.1.8

### Patch Changes

- [#219](https://github.com/marko-js/language-server/pull/219) [`301bdf4`](https://github.com/marko-js/language-server/commit/301bdf420bf636250b3213ec6bbcd912ad9a338c) Thanks [@LuLaValva](https://github.com/LuLaValva)! - fix in attribute tags within if statements

- Updated dependencies [[`301bdf4`](https://github.com/marko-js/language-server/commit/301bdf420bf636250b3213ec6bbcd912ad9a338c)]:
  - @marko/language-tools@2.1.6

## 1.1.7

### Patch Changes

- [#212](https://github.com/marko-js/language-server/pull/212) [`5fbd91d`](https://github.com/marko-js/language-server/commit/5fbd91de84d331c945de4dd4dcd931c9769ff788) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When considering if a Marko file should be parsed as typescript, it will now default to typescript for any file containing `tsconfig`. Previously this would exclusively match `tsconfig.json` which would fail with files like `tsconfig.build.json`.

- [#214](https://github.com/marko-js/language-server/pull/214) [`97787c2`](https://github.com/marko-js/language-server/commit/97787c2be4d136e335664b0aa9252916125c6f63) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- Updated dependencies [[`5fbd91d`](https://github.com/marko-js/language-server/commit/5fbd91de84d331c945de4dd4dcd931c9769ff788), [`97787c2`](https://github.com/marko-js/language-server/commit/97787c2be4d136e335664b0aa9252916125c6f63)]:
  - @marko/language-tools@2.1.5

## 1.1.6

### Patch Changes

- [#209](https://github.com/marko-js/language-server/pull/209) [`dbcee5a`](https://github.com/marko-js/language-server/commit/dbcee5a387bcb58cad93624ec7f3982b27fc093a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#209](https://github.com/marko-js/language-server/pull/209) [`374392e`](https://github.com/marko-js/language-server/commit/374392e78f82671c065426726ff420e90ddf6148) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where directory names instead of file names were being passed to `createRequire` causing some lookups to be one directory too high and missing resolving installed modules.

- [#209](https://github.com/marko-js/language-server/pull/209) [`5b371ff`](https://github.com/marko-js/language-server/commit/5b371ffa26cf691bbb8dbda77319ef9d6cfca9cb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where default compiler config was not being set properly.

- Updated dependencies [[`dbcee5a`](https://github.com/marko-js/language-server/commit/dbcee5a387bcb58cad93624ec7f3982b27fc093a), [`374392e`](https://github.com/marko-js/language-server/commit/374392e78f82671c065426726ff420e90ddf6148)]:
  - @marko/language-tools@2.1.4

## 1.1.5

### Patch Changes

- [#207](https://github.com/marko-js/language-server/pull/207) [`db71899`](https://github.com/marko-js/language-server/commit/db71899ba0f82dc5f2bbc6033cb0942e0143b09e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with untitled files causing errors in the language server.

## 1.1.4

### Patch Changes

- [#204](https://github.com/marko-js/language-server/pull/204) [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fallback to loading compiler relative to the Marko runtime if not hoisted.

- [#204](https://github.com/marko-js/language-server/pull/204) [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When no default compiler registered, avoid swallowing original error when unable to load compiler.

- Updated dependencies [[`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1), [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1)]:
  - @marko/language-tools@2.1.3

## 1.1.3

### Patch Changes

- [#200](https://github.com/marko-js/language-server/pull/200) [`e05c6f6`](https://github.com/marko-js/language-server/commit/e05c6f622730160e05581552df6e5bf4bb64ce57) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with default compiler not being found.

- [#200](https://github.com/marko-js/language-server/pull/200) [`7903aa0`](https://github.com/marko-js/language-server/commit/7903aa09acbedddee3f9177cd54ec05b79edc75e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure consistent ordering of results returned from merged language server plugins. Previously response order was determined by the order in which individual plugins (css, typescript, marko and html) responded asynchronously, now it is always in a preset order.

- Updated dependencies [[`e05c6f6`](https://github.com/marko-js/language-server/commit/e05c6f622730160e05581552df6e5bf4bb64ce57)]:
  - @marko/language-tools@2.1.2

## 1.1.2

### Patch Changes

- [#197](https://github.com/marko-js/language-server/pull/197) [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Lazily load the default compiler and translator.

- [#197](https://github.com/marko-js/language-server/pull/197) [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Move @marko/compiler to a peerDependency of @marko/type-check to avoid conflicts.

- Updated dependencies [[`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796), [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796)]:
  - @marko/language-tools@2.1.1

## 1.1.1

### Patch Changes

- [#195](https://github.com/marko-js/language-server/pull/195) [`7a07f85`](https://github.com/marko-js/language-server/commit/7a07f8585e4a0c6e0464aa375f5e4e53138b51a6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - VSCode has a regression which causes all intelisense to break after a completion with a multi choice snippet is provided. The language server currently uses that to provide completions for attributes defined with an `enum` value. To resolve this issue, enum completions are simplified to not provide the choice based completion until this is resolved in vscode or another workaround is found.

## 1.1.0

### Minor Changes

- [#189](https://github.com/marko-js/language-server/pull/189) [`e7f82cc`](https://github.com/marko-js/language-server/commit/e7f82ccbb9d91b2327809dad4343cee1ab01d62d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add accessibility linting for Marko templates.

### Patch Changes

- [#189](https://github.com/marko-js/language-server/pull/189) [`e7f82cc`](https://github.com/marko-js/language-server/commit/e7f82ccbb9d91b2327809dad4343cee1ab01d62d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where opening new documents were not triggering validations to run until a file was changed.

- Updated dependencies [[`e7f82cc`](https://github.com/marko-js/language-server/commit/e7f82ccbb9d91b2327809dad4343cee1ab01d62d)]:
  - @marko/language-tools@2.1.0

## 1.0.21

### Patch Changes

- [#186](https://github.com/marko-js/language-server/pull/186) [`5992e17`](https://github.com/marko-js/language-server/commit/5992e174e64d7106b73a51c878745b84293b3588) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where @marko/type-check was emitting files within node_modules.

- Updated dependencies [[`5992e17`](https://github.com/marko-js/language-server/commit/5992e174e64d7106b73a51c878745b84293b3588)]:
  - @marko/language-tools@2.0.11

## 1.0.20

### Patch Changes

- [#183](https://github.com/marko-js/language-server/pull/183) [`f2c791a`](https://github.com/marko-js/language-server/commit/f2c791af24690ec8d6d7155c6a6d7ed6b6b373e7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix importing a commonjs component file with JSDOC type generation.

- Updated dependencies [[`f2c791a`](https://github.com/marko-js/language-server/commit/f2c791af24690ec8d6d7155c6a6d7ed6b6b373e7)]:
  - @marko/language-tools@2.0.10

## 1.0.19

### Patch Changes

- [#181](https://github.com/marko-js/language-server/pull/181) [`15cf245`](https://github.com/marko-js/language-server/commit/15cf245555148a07a20ccd3f08a855cc41364260) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where Marko files within node_modules without an explicit `marko.json` were not being loaded. Internally this switches to a new api that should not be tripped up by either export maps and / or a missing `marko.json` when trying to resolve Marko files.

- Updated dependencies [[`15cf245`](https://github.com/marko-js/language-server/commit/15cf245555148a07a20ccd3f08a855cc41364260)]:
  - @marko/language-tools@2.0.9

## 1.0.18

### Patch Changes

- [#179](https://github.com/marko-js/language-server/pull/179) [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - The format command should now propely output export statements which can be parsed by the Marko parser.

- [#179](https://github.com/marko-js/language-server/pull/179) [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Downgrade the strip-json-comments module to match the version used by Marko. The latest version does not work in commonjs environments.

- Updated dependencies [[`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133), [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133)]:
  - @marko/language-tools@2.0.8

## 1.0.17

### Patch Changes

- [#176](https://github.com/marko-js/language-server/pull/176) [`1ce128e`](https://github.com/marko-js/language-server/commit/1ce128e0009ee3385f83f3dfe975eb8dd40be13c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where tags exposed from modules with "export maps" were not being discovered if their package.json file was not exported. (This now instead resolves relative to the marko.json file which should be listed in the export map).

## 1.0.16

### Patch Changes

- [#173](https://github.com/marko-js/language-server/pull/173) [`fc90d03`](https://github.com/marko-js/language-server/commit/fc90d03519bc27f99624eb030533002cd5b03b72) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Surface new diagnostic information from Marko compiler. Also properly surfaces diagnostic from AggregateErrors thrown in the compiler.

## 1.0.15

### Patch Changes

- [#171](https://github.com/marko-js/language-server/pull/171) [`6259092`](https://github.com/marko-js/language-server/commit/625909231a4e00d0cf9c4669ab1b470d905028d2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where trailing commas in the arguments of some tags would produce invalid typescript.

- [#171](https://github.com/marko-js/language-server/pull/171) [`70b4703`](https://github.com/marko-js/language-server/commit/70b4703ee585c293b8ec488485001b982f1272aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Use new error location meta data from compiler if available.

- Updated dependencies [[`6259092`](https://github.com/marko-js/language-server/commit/625909231a4e00d0cf9c4669ab1b470d905028d2)]:
  - @marko/language-tools@2.0.7

## 1.0.14

### Patch Changes

- [#167](https://github.com/marko-js/language-server/pull/167) [`a1df9e4`](https://github.com/marko-js/language-server/commit/a1df9e43cb53398dae3a317adad6d4095655677e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade prettier-plugin-marko

- [#167](https://github.com/marko-js/language-server/pull/167) [`bf5f285`](https://github.com/marko-js/language-server/commit/bf5f2859eefdb5e4817c0122ef9324372c5dbc0a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Strip out attribute modifiers from typescript output.

- [#167](https://github.com/marko-js/language-server/pull/167) [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where scriptlets were not able to be mixed with attribute tags.

- [#167](https://github.com/marko-js/language-server/pull/167) [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where else/else-if tags with attribute tags were getting incorrect completions.

- Updated dependencies [[`bf5f285`](https://github.com/marko-js/language-server/commit/bf5f2859eefdb5e4817c0122ef9324372c5dbc0a), [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568), [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568)]:
  - @marko/language-tools@2.0.6

## 1.0.13

### Patch Changes

- [#164](https://github.com/marko-js/language-server/pull/164) [`50e43f1`](https://github.com/marko-js/language-server/commit/50e43f1387ebbcfb36c8120b7e9e1ce5b7b937ce) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#164](https://github.com/marko-js/language-server/pull/164) [`ec60968`](https://github.com/marko-js/language-server/commit/ec60968f49b1e8679bd33f2c7fc2fda69c4251d1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bring printing of hover documentation more inline with the typescript language server.

- Updated dependencies [[`50e43f1`](https://github.com/marko-js/language-server/commit/50e43f1387ebbcfb36c8120b7e9e1ce5b7b937ce)]:
  - @marko/language-tools@2.0.5

## 1.0.12

### Patch Changes

- [#162](https://github.com/marko-js/language-server/pull/162) [`67ef015`](https://github.com/marko-js/language-server/commit/67ef0151af21ac9773af36fe7f1ccc20428bf162) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- Updated dependencies [[`67ef015`](https://github.com/marko-js/language-server/commit/67ef0151af21ac9773af36fe7f1ccc20428bf162), [`52bc92f`](https://github.com/marko-js/language-server/commit/52bc92fffdd866f6b826cad4c55bb100b2513a72)]:
  - @marko/language-tools@2.0.4

## 1.0.11

### Patch Changes

- [#160](https://github.com/marko-js/language-server/pull/160) [`a0e13d8`](https://github.com/marko-js/language-server/commit/a0e13d884c70fb3b1d6d8e5bf3fa39c35b1123a0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where some renderer types were not being constrained enough.

- Updated dependencies [[`a0e13d8`](https://github.com/marko-js/language-server/commit/a0e13d884c70fb3b1d6d8e5bf3fa39c35b1123a0)]:
  - @marko/language-tools@2.0.3

## 1.0.10

### Patch Changes

- [#158](https://github.com/marko-js/language-server/pull/158) [`de0df11`](https://github.com/marko-js/language-server/commit/de0df11ac522b41a0942d0791b69bc7d209aca9c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- Updated dependencies [[`de0df11`](https://github.com/marko-js/language-server/commit/de0df11ac522b41a0942d0791b69bc7d209aca9c)]:
  - @marko/language-tools@2.0.2

## 1.0.9

### Patch Changes

- [#156](https://github.com/marko-js/language-server/pull/156) [`9c78a83`](https://github.com/marko-js/language-server/commit/9c78a832e55de7f34a5bc6f202e9893ab2937227) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with ts-plugins resolver override not correctly resolving when a mix of Marko and JS files were requested.

## 1.0.8

### Patch Changes

- [#153](https://github.com/marko-js/language-server/pull/153) [`c147a8e`](https://github.com/marko-js/language-server/commit/c147a8eb4c12adde889316c2349df60f26ce4291) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression that caused ts-plugin to crash and a failure to resolve the internal Marko types.

- Updated dependencies [[`c147a8e`](https://github.com/marko-js/language-server/commit/c147a8eb4c12adde889316c2349df60f26ce4291)]:
  - @marko/language-tools@2.0.1

## 1.0.7

### Patch Changes

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade internal dependencies

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Use cached import resolution in more cases

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using deprecated TS apis

- Updated dependencies [[`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610), [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610)]:
  - @marko/language-tools@2.0.0

## 1.0.6

### Patch Changes

- [#148](https://github.com/marko-js/language-server/pull/148) [`e823df5`](https://github.com/marko-js/language-server/commit/e823df5d8c54aecc0dac7476848d89920896b628) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - No longer use a default `Input` type of `Component['input']` for inline class components.

- Updated dependencies [[`e823df5`](https://github.com/marko-js/language-server/commit/e823df5d8c54aecc0dac7476848d89920896b628)]:
  - @marko/language-tools@1.0.3

## 1.0.5

### Patch Changes

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer only importing external components files as a type.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update attr tag generation to be inline with https://github.com/marko-js/marko/pull/1909.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Remove `resolve-from` as a dependency.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade internal dependencies.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve `Input` default types when working inferred from a class / component file.

- Updated dependencies [[`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa), [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa), [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa), [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa), [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa)]:
  - @marko/language-tools@1.0.2

## 1.0.4

### Patch Changes

- [#144](https://github.com/marko-js/language-server/pull/144) [`6c163f0`](https://github.com/marko-js/language-server/commit/6c163f09ab22a1cd06d736ff3a30ff533429201b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with ScriptInfo not properly being registered via ts-plugin.

## 1.0.3

### Patch Changes

- [#142](https://github.com/marko-js/language-server/pull/142) [`0f14402`](https://github.com/marko-js/language-server/commit/0f14402328f86ab123cdbf098cf850620a0e76b7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve typing of @marko/run projects.

- [#142](https://github.com/marko-js/language-server/pull/142) [`ec79775`](https://github.com/marko-js/language-server/commit/ec7977588385accdddc7375ae0f10d5740877c0c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid crashing ts plugin if there's an error in Marko's ts plugin. Better handle some script extraction errors.

- [#142](https://github.com/marko-js/language-server/pull/142) [`fcf9553`](https://github.com/marko-js/language-server/commit/fcf9553e89f3e64b9dc03716cccdd437bbd1dc7a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve the ts language server default / required configs.

- Updated dependencies [[`0f14402`](https://github.com/marko-js/language-server/commit/0f14402328f86ab123cdbf098cf850620a0e76b7)]:
  - @marko/language-tools@1.0.1

## 1.0.2

### Patch Changes

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using ts.sys.readDirectory for component file scanning (it was extremely slow).

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ignore errors when loading taglibs.

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor the resolver intercepting for Marko files to avoid first putting Marko file resolution through TypeScripts resolver.

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve compiler loading to hit cache more often

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where taglib lookups where not built against the correct directory.

- [#140](https://github.com/marko-js/language-server/pull/140) [`b54f69a`](https://github.com/marko-js/language-server/commit/b54f69af07253c09cf004cf312e3cdb7a26710e5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with [cm][tj]s files not being loaded properly within Marko files.

## 1.0.1

### Patch Changes

- [#137](https://github.com/marko-js/language-server/pull/137) [`033394c`](https://github.com/marko-js/language-server/commit/033394c185af66077926a9c39a54f184a4b61e7c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve location where import/export insertions are added to the document.

## 1.0.0

### Major Changes

- [#132](https://github.com/marko-js/language-server/pull/132) [`0fbdfa3`](https://github.com/marko-js/language-server/commit/0fbdfa330a3ca7acc84d5f58b939e18b4fe48abc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Adds TypeScript support.

### Patch Changes

- Updated dependencies [[`0fbdfa3`](https://github.com/marko-js/language-server/commit/0fbdfa330a3ca7acc84d5f58b939e18b4fe48abc)]:
  - @marko/language-tools@1.0.0

## 0.12.17

### Patch Changes

- [#128](https://github.com/marko-js/language-server/pull/128) [`3041a4e`](https://github.com/marko-js/language-server/commit/3041a4e0c26968cfa4f2ace464a6b4c2de336b68) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve syntax highlighting for JS style comments in html blocks.

## 0.12.16

### Patch Changes

- [#126](https://github.com/marko-js/language-server/pull/126) [`7eb56d4`](https://github.com/marko-js/language-server/commit/7eb56d4afb6b9ba792a8347f06202c9d20b5a5cf) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade Marko dependencies.

## 0.12.15

### Patch Changes

- [#122](https://github.com/marko-js/language-server/pull/122) [`c748adc`](https://github.com/marko-js/language-server/commit/c748adcd1595d595e093d4b64fd48ce9fd63b65b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

* [#122](https://github.com/marko-js/language-server/pull/122) [`c748adc`](https://github.com/marko-js/language-server/commit/c748adcd1595d595e093d4b64fd48ce9fd63b65b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with displaying invalid diagnostics.

## 0.12.14

### Patch Changes

- [#120](https://github.com/marko-js/language-server/pull/120) [`536e7f4`](https://github.com/marko-js/language-server/commit/536e7f4044dd85ea23e05331876380d8175bae32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 0.12.13

### Patch Changes

- [#116](https://github.com/marko-js/language-server/pull/116) [`7ebc777`](https://github.com/marko-js/language-server/commit/7ebc777067b0d3a22c638eee72b31e8b2a4715cd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement document symbols provider.

* [#118](https://github.com/marko-js/language-server/pull/118) [`7bb0f9a`](https://github.com/marko-js/language-server/commit/7bb0f9a6a2b611c75fcb81ace49b8c91051d0d2c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement hover provider for tag names.

## 0.12.12

### Patch Changes

- [#114](https://github.com/marko-js/language-server/pull/114) [`868a0fa`](https://github.com/marko-js/language-server/commit/868a0fa1930722c8461c4755f0be91433247355a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add auto completion for tag import shorthand.

## 0.12.11

### Patch Changes

- [#112](https://github.com/marko-js/language-server/pull/112) [`7930415`](https://github.com/marko-js/language-server/commit/7930415f18e4f8dfcd736be21c414d4b80e8f458) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve filesystem completions.

## 0.12.10

### Patch Changes

- [#111](https://github.com/marko-js/language-server/pull/111) [`f88ca6d`](https://github.com/marko-js/language-server/commit/f88ca6d3b57fd3401ab715751cba42af24f5f5fc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve completions for file system paths.

* [#109](https://github.com/marko-js/language-server/pull/109) [`771a6e7`](https://github.com/marko-js/language-server/commit/771a6e78c515e9c79d86f2dfe43e536d332be40e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implements document links provider.

## 0.12.9

### Patch Changes

- [#106](https://github.com/marko-js/language-server/pull/106) [`0070dc0`](https://github.com/marko-js/language-server/commit/0070dc010f3d8bdfba1643c8bd8df32023aed392) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implements document highlight provider (currently for stylesheets).

* [#108](https://github.com/marko-js/language-server/pull/108) [`2f9195b`](https://github.com/marko-js/language-server/commit/2f9195b06531613fefc74d0436d557107764cec1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implements references provider (currently for stylesheets).

## 0.12.8

### Patch Changes

- [#105](https://github.com/marko-js/language-server/pull/105) [`09b6a55`](https://github.com/marko-js/language-server/commit/09b6a55e1353317013c68ccc4ba1c0c31fcd4261) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with css extraction

* [#104](https://github.com/marko-js/language-server/pull/104) [`40865d0`](https://github.com/marko-js/language-server/commit/40865d01b7904ffcf874b20f3d663aaef84e3972) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement document color provider (currently just for stylsheets).

- [#100](https://github.com/marko-js/language-server/pull/100) [`6a23259`](https://github.com/marko-js/language-server/commit/6a232590c60dfccf5be69d92556de55b5746e280) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement rename provider (currently just for stylsheets).

* [#102](https://github.com/marko-js/language-server/pull/102) [`928d9dc`](https://github.com/marko-js/language-server/commit/928d9dcbecb6c109d5cfde2f70a8ab7808993d2e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Implement code action provider (currently just for stylsheets).

## 0.12.7

### Patch Changes

- [#98](https://github.com/marko-js/language-server/pull/98) [`26589ef`](https://github.com/marko-js/language-server/commit/26589ef00a625b0164722c8f0062f394cd00e74e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with diagnostic cache not invalidating.

## 0.12.6

### Patch Changes

- [#94](https://github.com/marko-js/language-server/pull/94) [`bf304da`](https://github.com/marko-js/language-server/commit/bf304dadd5071a01322cef4fa2f5028119221504) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 0.12.5

### Patch Changes

- [#92](https://github.com/marko-js/language-server/pull/92) [`f0a97e3`](https://github.com/marko-js/language-server/commit/f0a97e39ddd148f160f0e7bab5af2e295edb1588) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve handling of untitled files.

* [#92](https://github.com/marko-js/language-server/pull/92) [`53521d0`](https://github.com/marko-js/language-server/commit/53521d02bd97bddef9c931bb1769b2133d5f0fc9) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add hover provider for inline stylesheets

## 0.12.4

### Patch Changes

- [#86](https://github.com/marko-js/language-server/pull/86) [`7c35ae3`](https://github.com/marko-js/language-server/commit/7c35ae3b3aeb6e614355db1d1e0b07435768893d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor to better support embedded services (improved css completions).

* [#86](https://github.com/marko-js/language-server/pull/86) [`7c35ae3`](https://github.com/marko-js/language-server/commit/7c35ae3b3aeb6e614355db1d1e0b07435768893d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Switch to upgraded parser / cst.

## 0.12.3

### Patch Changes

- [#79](https://github.com/marko-js/language-server/pull/79) [`f9198dd`](https://github.com/marko-js/language-server/commit/f9198dd026431ece0159c3c08322d8f69218d65a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade depencencies

* [#81](https://github.com/marko-js/language-server/pull/81) [`4bcca51`](https://github.com/marko-js/language-server/commit/4bcca515615e800e5297564494e6b7f6aaf530a3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where goto definitions were erroring.

## 0.12.2

### Patch Changes

- [#62](https://github.com/marko-js/language-server/pull/62) [`08231ee`](https://github.com/marko-js/language-server/commit/08231ee22f13c0fc166d2d97b1ca630a6daf96ef) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade package dependencies.

## 0.12.1

### Patch Changes

- [#48](https://github.com/marko-js/language-server/pull/48) [`5236ac4`](https://github.com/marko-js/language-server/commit/5236ac464faa7efdad9a7eefd5dfc3c30c3b9e32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with prettier-marko not being bundled or found

## 0.12.0

### Minor Changes

- 26a76b7: Upgrade internal tooling. VSCode extension is now bundled for faster startup.

# [0.11.0](https://github.com/marko-js/language-server/compare/@marko/language-server@0.10.1...@marko/language-server@0.11.0) (2021-11-29)

### Features

- improve support for using custom translators ([02ade04](https://github.com/marko-js/language-server/commit/02ade04fa1dd4dbeb5f40a2ac0259710ce06f455))

## [0.10.1](https://github.com/marko-js/language-server/compare/@marko/language-server@0.10.0...@marko/language-server@0.10.1) (2021-11-22)

### Bug Fixes

- use fallback if cannot load user compiler ([9164a45](https://github.com/marko-js/language-server/commit/9164a45baf2b0a6300e9776d543522e1ba4472be))

# [0.10.0](https://github.com/marko-js/language-server/compare/@marko/language-server@0.9.1...@marko/language-server@0.10.0) (2021-10-22)

### Features

- upgrade marko ([e88875c](https://github.com/marko-js/language-server/commit/e88875cd014ac5539778ab186ff3b9afd4cfbfbe))

## [0.9.1](https://github.com/marko-js/language-server/compare/@marko/language-server@0.9.0...@marko/language-server@0.9.1) (2021-10-13)

### Bug Fixes

- formatting untitled files ([f976ead](https://github.com/marko-js/language-server/commit/f976eadb25c962d87ff36f9130f368bdca87dd45))

# [0.9.0](https://github.com/marko-js/language-server/compare/@marko/language-server@0.8.0...@marko/language-server@0.9.0) (2021-10-13)

### Features

- improve code formatting command ([1733d69](https://github.com/marko-js/language-server/commit/1733d694c16c0ddad72986486b5d53d7fd3b491c))

# [0.8.0](https://github.com/marko-js/language-server/compare/@marko/language-server@0.7.5...@marko/language-server@0.8.0) (2021-10-12)

### Features

- switch to prettier based formatter ([439ef33](https://github.com/marko-js/language-server/commit/439ef339da2bba5ab2bbd5741d42239251db5d8f))

## [0.7.5](https://github.com/marko-js/language-server/compare/@marko/language-server@0.7.4...@marko/language-server@0.7.5) (2021-10-09)

### Bug Fixes

- issue with parser not emitting events ([c7ce48d](https://github.com/marko-js/language-server/commit/c7ce48d5591aaa71bfd41ca797fb20cd14201cd9))

## [0.7.4](https://github.com/marko-js/language-server/compare/@marko/language-server@0.7.3...@marko/language-server@0.7.4) (2021-08-12)

### Bug Fixes

- **server:** issue loading compiler ([b71fef5](https://github.com/marko-js/language-server/commit/b71fef5b67f01cbb1678689246c8e4e1c6637057))

## [0.7.3](https://github.com/marko-js/language-server/compare/@marko/language-server@0.7.2...@marko/language-server@0.7.3) (2021-07-29)

**Note:** Version bump only for package @marko/language-server

## [0.7.2](https://github.com/marko-js/language-server/compare/@marko/language-server@0.7.1...@marko/language-server@0.7.2) (2021-07-28)

**Note:** Version bump only for package @marko/language-server

## [0.7.1](https://github.com/marko-js/language-server/compare/@marko/language-server@0.7.0...@marko/language-server@0.7.1) (2021-07-26)

### Bug Fixes

- add missing dep ([89293e4](https://github.com/marko-js/language-server/commit/89293e43721354489d28ab9b214355a3f394ece6))

# [0.7.0](https://github.com/marko-js/language-server/compare/@marko/language-server@0.6.2...@marko/language-server@0.7.0) (2021-07-26)

### Features

- upgrade to Marko 5, stop surfacing taglib errors ([e9b3a7e](https://github.com/marko-js/language-server/commit/e9b3a7e9a9e14ab31983e52b906b780dd49528a6))

## [0.6.2](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.6.1...@marko/language-server@0.6.2) (2021-05-05)

**Note:** Version bump only for package @marko/language-server

## [0.6.1](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.6.0...@marko/language-server@0.6.1) (2021-02-08)

### Bug Fixes

- **language-server:** handle errors thrown while parsing ([3cc2b32](https://github.com/marko-js/language-server/tree/main/server/commit/3cc2b32ca42c7f5a24e75554baf0bc1ef59e12e5))

# [0.6.0](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.5.0...@marko/language-server@0.6.0) (2021-02-07)

### Features

- improve support for future atom client ([54edd9e](https://github.com/marko-js/language-server/tree/main/server/commit/54edd9e4d0c27938714b3241a01a9c5bf03e5134))

# [0.5.0](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.4.1...@marko/language-server@0.5.0) (2021-02-05)

### Features

- update with latest vscode deps, some refactoring ([006238a](https://github.com/marko-js/language-server/tree/main/server/commit/006238aa8d972b0a3683a0eaf0038d37af5235fc))

## [0.4.1](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.4.0...@marko/language-server@0.4.1) (2019-12-04)

### Bug Fixes

- never attribute takes precidence ([93a1b44](https://github.com/marko-js/language-server/tree/main/server/commit/93a1b44))

# [0.4.0](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.3.0...@marko/language-server@0.4.0) (2019-12-04)

### Features

- add never type to attr def to allow blacklisting attrs ([0ef17c6](https://github.com/marko-js/language-server/tree/main/server/commit/0ef17c6))

# [0.3.0](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.2.4...@marko/language-server@0.3.0) (2019-10-18)

### Features

- **language-server:** add support for legacy dynamic attrs ([6ea0ddd](https://github.com/marko-js/language-server/tree/main/server/commit/6ea0ddd))

## [0.2.4](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.2.3...@marko/language-server@0.2.4) (2019-10-18)

### Bug Fixes

- **language-server:** issue with checking for older Marko versions ([c8315f8](https://github.com/marko-js/language-server/tree/main/server/commit/c8315f8))

## [0.2.3](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.2.2...@marko/language-server@0.2.3) (2019-10-16)

### Bug Fixes

- clear Marko caches between completions ([677fc01](https://github.com/marko-js/language-server/tree/main/server/commit/677fc01))

## [0.2.2](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.2.1...@marko/language-server@0.2.2) (2019-08-27)

### Bug Fixes

- **language-server:** paths now work on windows ([1f2bbb0](https://github.com/marko-js/language-server/tree/main/server/commit/1f2bbb0))

## [0.2.1](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.2.0...@marko/language-server@0.2.1) (2019-08-22)

### Bug Fixes

- improve deployment scripts ([51e5915](https://github.com/marko-js/language-server/tree/main/server/commit/51e5915))
- missing tslib dependency ([fa86608](https://github.com/marko-js/language-server/tree/main/server/commit/fa86608))

# [0.2.0](https://github.com/marko-js/language-server/tree/main/server/compare/@marko/language-server@0.0.3...@marko/language-server@0.2.0) (2019-08-22)

### Features

- javascript autocomplete and fixed issues with style ([9b84dd2](https://github.com/marko-js/language-server/tree/main/server/commit/9b84dd2))
