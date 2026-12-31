# @marko/language-tools

## 4.0.1

### Patch Changes

- [#685](https://github.com/marko-js/language-server/pull/685) [`4f58c95`](https://github.com/marko-js/language-server/commit/4f58c95c0bb18e3a187b0f803051ac9569217a69) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix a `Cannot read properties of undefined (reading 'range')` error in VS Code, and a missing outline, while a tag is not closed yet.

## 4.0.0

### Major Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add a TypeScript 7.1 content mapper for `.marko` files. Naming it in a tsconfig's `contentMappers` (`{ "package": "@marko/language-tools", "extensions": [".marko"] }`) makes `tsc --runExternalCode` type check templates and, with `declaration` on, emit their declarations (`x.d.marko.ts`), lets `.ts` files import templates with their types, and gives TypeScript's own language server hover, completion, definitions, references, rename and diagnostics inside templates. It replaces `@marko/ts-plugin`: remove that from a tsconfig's `compilerOptions.plugins` and add the mapper.

  The generated code whose problems are not the user's (eg a change handler's parameter) is marked with the mapper's diagnostic directives rather than `// @ts-ignore` comments, so tools that lint mapped files (eg `tsrs-lint`) leave it out too.

  A tag named in an import or export statement (`from "<my-tag>"`) or in an `import("<tag>")` type (eg `Marko.Return<(typeof import("<my-tag>"))["default"]>`) resolves to its template, as before. That is for templates only: a `.ts` file imports the template by its path.

  Renaming a tag variable, or finding its references, includes where it is assigned, and a shorthand assignment to one (`({ x } = y)`) type checks instead of being reported as a syntax error.

  Attribute names are checked as identifiers, so TypeScript suggests the right name for a misspelled one, completes one with a method (`onClick() {}`) and renames it. A rename or search from any selector of a class that `<style/styles>` or a CSS module exports reaches all the others, and the places it is used. A name written with an escape (`.icon\:add`) is not typed.

  A class component in a JavaScript file (`component.js`) is typed with `allowJs` or by a `component.d.ts`. Otherwise it is `any`, which TypeScript reports once, at the template's start, under `noImplicitAny`.

  CSS modules are typed when a project lists `.module.css` (or `.module.scss`, `.module.less`) among the mapper's extensions. `@marko/run`'s `.marko-run/routes.d.ts` is no longer added for you: include it in the tsconfig. A package's template with a declaration beside it (`x.d.marko.ts`, or a legacy `x.d.marko`), one in `node_modules`, in the project's output or one its tsconfig does not include (or excludes), is typed by that declaration; a project's own templates are checked from their source, unless a legacy `x.d.marko` is written beside one.

  Breaking API changes:

  - `extractScript` returns the script with TypeScript 7's span map and diagnostic directives (`{ text, mappings, directives }`) instead of an `Extracted`, and takes a compiler `project` and an `interop` flag in place of `ts`, `lookup` and `translator`.
  - `Processors`, `extractCSSModule`, `ExtractCSSModuleOptions`, `writeStyleModuleType`, `Extracted.generatedOffsetsAt`, `Extracted.sourceRangesAt`, `Extracted.hoverOffsetAt`, `Extracted.hoverLocationAt` and `ExtractScriptOptions.runtimeTypesCode` are removed.
  - `Project.getTagLookup` returns the compiler's `Lookup`, which `extractStyle` takes as its `lookup`.
  - `Project.getCompiler` is replaced by `Project.getCoreCompiler`.
  - `Project.getTypeLibs` and `Project.setDefaultTypePaths` are replaced by `Project.getRuntimeTypes`, `Project.resolveTypesFile`, `Project.setInternalTypesFile` and `Project.setDefaultMarkoTypesFile`, and `Project.getScriptLang` takes only a file name and the default. `Project.setDefaultCompilerMeta` takes a translator, and the compiler's core entry where templates are analyzed, instead of a compiler and its config.

  The mapper uses `@marko/compiler/project` for tag discovery and the matching compiler’s lightweight parser and visitor keys for script extraction. The mapper watches linked definitions and refreshes its project after an install, including when the lockfile changed before the packages were installed.

  Use Marko 5.44 or later in the 5.x series, or Marko 6.6 or later in the 6.x series. If you depend on `@marko/compiler` directly, upgrade it to 5.46 or later at the same time. The VS Code extension supplies its bundled runtime for standalone files without Marko.

### Minor Changes

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Compiler diagnostics, quick fixes and the compiled output preview now come from `@marko/compiler/core` (`analyze`, `migrate` and `compile`), and tags from the compiler's `Project` lookups. Diagnostics include what analysis finds (eg a tag with no entry point, or a tag variable on a tag that returns nothing), not only what parsing and migrating do. A problem in a template the open one uses is reported at the top of the open one, with a link to where it is. Changes on disk are reported to the compiler by path, so it keeps what they leave unchanged; a lockfile changing (Bun's too, now) still starts over. A project whose compiler is older than these entries gets one diagnostic saying to update `marko` and `@marko/compiler`.

  `@marko/language-tools` adds `Project.getCoreCompiler` and `Project.invalidate`.

- [#682](https://github.com/marko-js/language-server/pull/682) [`3c95097`](https://github.com/marko-js/language-server/commit/3c95097ee3294fd5a3a677afed7a7e74e901ed9b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type more of what Marko allows in a template, and report more of what it does not:

  - What a dynamic tag names is checked where it may not be given: `<${input.content}(a, b)/>` with an optional `content`, `<${input.show && Child} size=1/>`. Content in such a tag may be a fallback for when it is not given, so it is not reported where the tag takes none.
  - A tag that takes a type parameter's value can be given one, spread or as an argument (`<${input.item}(item)/>` or `<${input.row} ...item index=1/>` in a template with an `Input<T>`).
  - A `<define>`'s arguments and attributes are checked in projects with Marko 5's types too, and its content and attribute tags go in what follows its arguments.
  - A function hoisted from below, or from inside another tag, can have parameters. (Any other hoisted value is still `never`: Marko only hoists functions.)
  - Assigning a variable of a pattern (`<const/{ value }=input>`) is checked against the change handler beside it (`valueChange`).
  - In the Tags API an attribute's name keeps a `:` that is not a bound attribute's modifier (`xml:space`, `foo:bar`).

  `// @ts-ignore` and `// @ts-expect-error` work above a tag, for its opening tag (but not for a `key` in the Class API).

  TypeScript completes a tag's attributes before anything is typed (`<my-tag |/>`).

## 3.0.3

### Patch Changes

- [#674](https://github.com/marko-js/language-server/pull/674) [`55a6fd2`](https://github.com/marko-js/language-server/commit/55a6fd2fc59cc05e5c74b440c25add878a25369d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type check `marko.internal.d.ts` on Marko 6's types, which have no `Marko.Component`, without errors when a project checks declaration files.

## 3.0.2

### Patch Changes

- [#670](https://github.com/marko-js/language-server/pull/670) [`c6546f0`](https://github.com/marko-js/language-server/commit/c6546f078db5dc60704136cd998fa9641e864799) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a `<!-- use tags -->` or `<!-- use class -->` comment that comes before a template's `<!doctype html>`, or after another comment at its start, as the compiler does.

## 3.0.1

### Patch Changes

- [#669](https://github.com/marko-js/language-server/pull/669) [`30836de`](https://github.com/marko-js/language-server/commit/30836def639d6e206a57579dfebf8335ffae8984) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Export a template's API again in a Marko 5 app with `@marko/run`, which reads it to type a layout's input: a Tags API layout failed with `@marko/run` before 0.11.19, and one whose `<return>` reads its input failed with `Type 'Input' recursively references itself as a base type`.

## 3.0.0

### Major Changes

- [#665](https://github.com/marko-js/language-server/pull/665) [`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A template's declaration is now the one TypeScript emits for its script, which `mtc` writes as `x.d.marko.ts` (where it wrote a Marko syntax `x.d.marko`). It names only Marko's public types, as one written by hand would, so it is typed by whatever tools and runtime read it: `Marko.Template<Input, Return>`, or for a generic template `Marko.TemplateOf<<T>(input: Input<T>) => Return>`, its signature (which Marko's types declare as of `marko` 5.41 and 6.5, so a generic template is typed with at least those), from which a tag infers its type arguments. A generic template's own methods (`render`, `mount`, …) take its input for its type parameters' constraints, so a caller with a given input asserts it as a template of that input: `const numbers = List as Marko.Template<Input<number>>;`. A tag of a template is checked against the template's input alone, so its errors name that input, and Marko 5's directives (`key`, `no-update`, …), which a Class API template checks apart, are no longer offered among its attributes; a Tags API template has none, so they are attributes passed to its input. A legacy `x.d.marko` written by hand beside a template still stands in for it, and ships as it is written. A template no longer exports `"~api"`, the API it is written in: `@marko/run` reads that from a Class API template's `Component`.

  A template's code is checked as the function the template's value is typed from: `input` is its parameter (its hover reads `(parameter) input: Input`) and `this` is the module's `undefined`, so reading a property of `this` reports that it is possibly undefined.

  `Processors`' `printTypes`, the print context's `printer`, `typeChecker`, `sourceFile` and `formatSettings`, and the `INTERNAL_API_VAR` and `INTERNAL_API_EXPORT_NAME` exports are removed from `@marko/language-tools`: the declaration is TypeScript's own.

### Patch Changes

- [#665](https://github.com/marko-js/language-server/pull/665) [`cea7961`](https://github.com/marko-js/language-server/commit/cea79616b43e0daa2c67d480336caa726215d48f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A Class API template's type has its `Component` (`Marko.Template<Input, void> & { Component: typeof Component }`), in the declaration `mtc` emits for it too, which tells it from one written in the Tags API. A tag's body is given by the key of its template's API (`renderBody` or `content`), as the compiler gives it, whatever the tag's input declares; a tag's value typed by hand (eg a dynamic tag's `Marko.Template<Input>`) takes it by the key its input declares.

- [#662](https://github.com/marko-js/language-server/pull/662) [`10dd629`](https://github.com/marko-js/language-server/commit/10dd6293e60018527a61c17ad0d5040bb315d002) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type a template's `class {}` block as a class rather than an abstract one: `Marko.Component` is not abstract, and nothing depended on it.

- [#664](https://github.com/marko-js/language-server/pull/664) [`8dd3cec`](https://github.com/marko-js/language-server/commit/8dd3ceca3ffbbef98800577f8d3fb05b96776afc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A project's own template is typed from its source, whatever `x.d.marko.ts` sits beside it, as a `.ts` file is with a `.d.ts` beside it. The declaration types the template for other projects (eg in a package). A legacy `x.d.marko` still stands in for a template wherever it is.

## 2.9.0

### Minor Changes

- [#655](https://github.com/marko-js/language-server/pull/655) [`a6bfe6f`](https://github.com/marko-js/language-server/commit/a6bfe6ffb1d1788f836c456b32ed682237d5f9ad) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - A template with a `x.d.marko.ts` beside it is typed by that declaration in the editor and in `mtc`, as a `.js` file is by its `.d.ts`, and as TypeScript itself reads one for an import of `x.marko`. A legacy Marko syntax `x.d.marko` is read as before, where there is no `x.d.marko.ts`. `@marko/language-tools` adds `getTemplateDeclaration`, which finds a template's declaration as they do.

### Patch Changes

- [#658](https://github.com/marko-js/language-server/pull/658) [`8213308`](https://github.com/marko-js/language-server/commit/8213308435bca46e15780e92788bb5965e2ef0a2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - In a Class API template, check Marko 5's directives on a tag (`key`, `no-update`, …) as Marko's directives, apart from the tag's input: where a tag's input declares an attribute of the same name (eg `key`), the directive was checked (and hovered) as that attribute. A tag's input is then checked against what the tag declares alone, which is faster for every tag, and an error that named `Directives & Input` names `Input`. In a Tags API template, which has no directives, such a name is an attribute like any other: one the tag does not declare is reported.

- [#649](https://github.com/marko-js/language-server/pull/649) [`80c4238`](https://github.com/marko-js/language-server/commit/80c42383f4b30256ea98fcd963cfb62ca1adb766) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type `<for by>` as the runtime calls it: it may return a number as well as a string, and `<for in>` passes `(key, value)`.

- [#650](https://github.com/marko-js/language-server/pull/650) [`e90cb63`](https://github.com/marko-js/language-server/commit/e90cb6307729d4096ee44b4df98c0976c746c300) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bind a JavaScript template's `Input` typedef once: a template whose script declares nothing of its own (eg a split component's) was reported as declaring `Input` twice (TS2300, with no position), so `mtc` failed on a template with no error.

- [#661](https://github.com/marko-js/language-server/pull/661) [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update Marko to 5.43, whose types declare `Marko.ComponentInput` and `Marko.ComponentOf`. A split component's template now takes its input and names its component by them (`Marko.ComponentInput<typeof import("./x.component")>`, `Marko.ComponentOf<…>`), where it used internal types.

- [#651](https://github.com/marko-js/language-server/pull/651) [`96e2c40`](https://github.com/marko-js/language-server/commit/96e2c408b07b170d2c8b9d6200135df46c8d0a83) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update Marko to 5.41 and 6.5 (`@marko/compiler` 5.43.5), whose types declare `Marko.TemplateOf`.

- [#652](https://github.com/marko-js/language-server/pull/652) [`fbf29e7`](https://github.com/marko-js/language-server/commit/fbf29e73c226aaea04e79f2df6d58235c376b63c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report a tag whose taglib names a file that does not exist (eg a `types` path in `marko.json`) with TypeScript's "Cannot find module" at the tag, in the editor too, where it was not reported.

- [#661](https://github.com/marko-js/language-server/pull/661) [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type `$global` as `Run.Context` in a project with `@marko/run`'s types (a route's own, where `@marko/run` generates one) and as `Marko.Global` otherwise, decided from the project's installed types. It was `MarkoRun.Context`, a name `@marko/run` has deprecated, read under a suppressed error in every template. A project's type libraries are now resolved for that project, where every project was given the first one's.

- [#646](https://github.com/marko-js/language-server/pull/646) [`ba745ef`](https://github.com/marko-js/language-server/commit/ba745efd8ca80db46425bd5e91f6b143fa2392f7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Decide that a template is in a `tags` directory as the compiler does, from the nearest taglib discovery directory, so a project under some folder named `tags` (`~/tags/my-app/`) is no longer typed as the Tags API while it compiles as the Class API.

- [#661](https://github.com/marko-js/language-server/pull/661) [`31ccdfe`](https://github.com/marko-js/language-server/commit/31ccdfe23784eadc0b41c3a9ba0e60cffd7ffa45) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - In a project with both APIs, give the body of a tag whose template is in a `tags` directory as `content` outright: such a template is written in the Tags API, so there is nothing to read from its type.

- [#657](https://github.com/marko-js/language-server/pull/657) [`ea476ab`](https://github.com/marko-js/language-server/commit/ea476ab2b9cd66e8863ce0be8899c88babba40a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a discovered template's module once per template that uses it, by its type, rather than at each of its tags: a tag whose taglib names a file that does not exist is reported ("Cannot find module") at the first tag naming it, and no longer also as an `unknown` object at each tag. An installed JavaScript template that ships no declaration is treated as TypeScript treats an untyped JavaScript package: it is not read, so `strict` reports its module once ("Could not find a declaration file") and nothing else, and its tag takes any input, where each of its tags was also reported as an `unknown` object (or, without `strict`, as not callable).

- [#659](https://github.com/marko-js/language-server/pull/659) [`baf5239`](https://github.com/marko-js/language-server/commit/baf5239f56bcccbe2be10080d316ad90a4b849b2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a `<!-- use tags -->` or `<!-- use class -->` comment at the start of a template: it was never found (the parser gives a comment to the node after it), so a template that says its API only by one was typed as the Class API.

## 2.8.2

### Patch Changes

- [#644](https://github.com/marko-js/language-server/pull/644) [`a6fd8de`](https://github.com/marko-js/language-server/commit/a6fd8de048a1d418571e527a8a613fb387e10e8a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read a template's directory once for every template in it when looking for its component file, rather than once per template.

- [#642](https://github.com/marko-js/language-server/pull/642) [`4f2c7a0`](https://github.com/marko-js/language-server/commit/4f2c7a0becf07cabc8eb5353936a0df6a0ad8fcb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.22.1, @marko/compiler 5.43.3 and prettier-plugin-marko 4.1.4, which all build on it: it fixes several misparses, reports unfinished concise constructs at EOF, and names what was unfinished in EOF diagnostics (eg "EOF reached while parsing scriptlet").

- [#645](https://github.com/marko-js/language-server/pull/645) [`42dd5e9`](https://github.com/marko-js/language-server/commit/42dd5e9189297eaa319a2d64ccc83cb6a1e18ae6) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Stop calling `configure` on a project's `@marko/compiler`, which replaced the global config that bundler plugins such as `@marko/vite` compile with when they run in the same process.

- [#644](https://github.com/marko-js/language-server/pull/644) [`a6fd8de`](https://github.com/marko-js/language-server/commit/a6fd8de048a1d418571e527a8a613fb387e10e8a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.22.2 and @marko/compiler 5.43.4: a line comment in a text tag's open tag (`<script// a</script>`) no longer throws, and templates parse faster.

## 2.8.1

### Patch Changes

- [#638](https://github.com/marko-js/language-server/pull/638) [`fd13ce4`](https://github.com/marko-js/language-server/commit/fd13ce47ba09a964fc0786d857f6671fc0adc77b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Underline the whole tag name of an `<if>`, `<else if>` or `<while>` that has no condition, instead of only where the name starts.

- [#641](https://github.com/marko-js/language-server/pull/641) [`687d7f0`](https://github.com/marko-js/language-server/commit/687d7f065a31443e51a3ec1df4c80f1c905ef21e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type a template's `render`, `mount` and other methods with the Marko runtime's own `Marko.Template` rather than a copy of its methods in every template, so hovers on them show the runtime's documentation and the generated code is smaller (by over a third for `marko@5` templates) and go to definition from one lands in the runtime's types. A template's class is declared rather than written as an expression, so `mtc` writes declarations without spelling out each template's members (a tenth faster on large projects). On `marko@5` a template's `render` and `renderSync` return the runtime's `Marko.Out` and `Marko.RenderResult` (whose `getComponent()` is a `Marko.Component`, rather than the template's own component), and a generic template's `render` takes what the runtime's does (with marko 5.40.3 or later, a stream or a callback). `extractScript`'s `runtimeTypesCode` option and `Project.getTypeLibs()`'s `markoTypesCode` are no longer used and are deprecated.

- [#637](https://github.com/marko-js/language-server/pull/637) [`e7927c3`](https://github.com/marko-js/language-server/commit/e7927c39dd81ecde9b93140c42dfe1cdb07a0895) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Leave the internal `__marko_internal_api` export out of the `.d.marko` that `mtc` writes for a JavaScript template, as for a TypeScript one. It was printed as `export { __marko_internal_api as ~api };`, which does not parse, so a package built from JavaScript templates shipped broken declarations.

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read the JSDoc `@typedef … Input` (and its `@template` type parameters) of a JavaScript template without TypeScript's parser, so `extractScript` finds it whether or not it is given `ts`. The `ts` option is no longer used and is deprecated.

- [#637](https://github.com/marko-js/language-server/pull/637) [`e7927c3`](https://github.com/marko-js/language-server/commit/e7927c39dd81ecde9b93140c42dfe1cdb07a0895) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report an `<if>`, `<else if>` or `<while>` that has no condition on the tag's name. TypeScript's error for it ("This kind of expression is always falsy") had no place in the template: the editor dropped it and `mtc` printed it with no location.

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Find a template's mutated tag variables as they are found rather than by scanning every variable for each tag, which took quadratic time: a template with 3,000 of them now extracts in about 50ms instead of 600ms.

- [#636](https://github.com/marko-js/language-server/pull/636) [`d441613`](https://github.com/marko-js/language-server/commit/d441613994d8cccd5cdb594ef82617911602c627) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report a placeholder or attribute value that does not parse (eg `${count count}` or `data-x=[#2](https://github.com/marko-js/language-server/issues/2)`) where it is, without the errors it used to cause in the code around it: a placeholder is written in brackets and an attribute value unwrapped, which TypeScript recovers from within the placeholder or the attribute.

- [#633](https://github.com/marko-js/language-server/pull/633) [`ba3036f`](https://github.com/marko-js/language-server/commit/ba3036f5de49373bda582c0c87c2d124ae41f04f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Report only the type arguments of a tag given type arguments it does not take. With repeated or conditional attribute tags, its input was also reported for having an internal `[Marko._.restAttrTags]` property, with no location in the template (`mtc` printed it; the editor dropped it). An error on that property now reports at the tag's name.

## 2.8.0

### Minor Changes

- [#621](https://github.com/marko-js/language-server/pull/621) [`ff493a0`](https://github.com/marko-js/language-server/commit/ff493a028838496832f9c995c9931d0f46417cac) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Show a template's doc comment wherever the template is used. A template that declares its `Input` names its template `Input` as well, so the comment above `Input` documents both: hovering the template imported by name (`import FancyButton from "./fancy-button.marko"`, `<FancyButton>`, `<${FancyButton}>`), or the name of a tag it defines (however the tag is found), shows the comment.

### Patch Changes

- [#620](https://github.com/marko-js/language-server/pull/620) [`a0976fd`](https://github.com/marko-js/language-server/commit/a0976fd7f2814d4fa8aec7f81a852786d865729d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Name an unknown attribute tag in TypeScript's messages as `'"itme"'` rather than `'["itme"]'`: an attribute tag's key is written quoted instead of computed.

- [#627](https://github.com/marko-js/language-server/pull/627) [`769f260`](https://github.com/marko-js/language-server/commit/769f26074bc98bc3939a4d2e2ceda804110ecbea) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type and check attribute tags that are not written once under their tag: repeated, or in an `<if>`, `<for>` or `<while>`. An attribute they do not have or a wrong value is reported at that attribute (or, for a whole group, at its first attribute tag), and a missing required one at the attribute tag; a template whose `Input` is `unknown` takes none. A generic tag infers its type parameters from them as from its attributes, also from a loop's values (eg `<pick selected=1>` with a `<for>` of numbers infers `number`), so its own params and handlers are typed by them too. Their body params are typed by the tag's input: by a generic tag's type parameters where they are written directly under it, repeated or in an `<if>`; `any` in a loop's body, an `<if>` with a scriptlet, or an attribute tag's own repeated attribute tags (eg in `<data-table rows=users><for|c| of=cols><@column|row|>`, `row` is `any` rather than `unknown`). A required attribute tag counts as given by an attribute tag of its name anywhere under the tag (or under its attribute tag), also one that not every render gives (eg only in an `<if>`, or in a `<for to=3>`, which was reported as missing); one given nowhere is still reported at the tag.

- [#628](https://github.com/marko-js/language-server/pull/628) [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type the repeated attribute tags in an attribute tag of a tag named by one of several templates (eg `<${flag ? Flat : Menu}>`) by those templates' inputs: their params were implicitly `any`.

- [#625](https://github.com/marko-js/language-server/pull/625) [`032f161`](https://github.com/marko-js/language-server/commit/032f1619030d25dda50463e95552e7215ac71f65) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Check a body whose only param is its input (eg a `<define>` with attributes, or an `input.content: Marko.Body<[{ … }]>`) as a template's input is checked, rather than by its arguments tuple, which TypeScript related member by member on every call: 60 such calls go from 70,158 to 422 type instantiations.

- [#629](https://github.com/marko-js/language-server/pull/629) [`34cec3a`](https://github.com/marko-js/language-server/commit/34cec3a631ccc1636e7b0970d08000c18ceb09d3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Show a core tag's doc comment when its name is hovered (eg `<id>`, `<await>`, or the deprecated `<effect>`), now that Marko documents each core tag above the `Input` of its types, as a template is documented. Hovering a tag whose template or types TypeScript cannot find (eg a core tag where Marko is not installed) no longer shows `any`.

- [#628](https://github.com/marko-js/language-server/pull/628) [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Check a dynamic tag named by a value of a type parameter's type (eg `<${input.as}>` with `as: S` and `S extends keyof Marko.NativeTags`, or `tag: T` with `T extends Marko.Template<…>`) by its constraint, with its attribute tags, instead of reporting `This expression is not callable`. One constrained to `Marko.Template` alone takes any input. An attribute tag on one named by a native tag's type parameter is reported, since a native tag has none.

- [#626](https://github.com/marko-js/language-server/pull/626) [`f17afc5`](https://github.com/marko-js/language-server/commit/f17afc5328dbe510372469ff57f1b1bc42f42c06) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Keep `mtc` from reporting `Property 'x' does not exist on type 'MergeScopes<never>'` with no location for a variable a template hoists whose type was lost, eg out of a tag whose input has an error (beside the error itself): the variable is `any` instead.

- [#628](https://github.com/marko-js/language-server/pull/628) [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Check a template rendered by an identifier (`import Card from "./card.marko"` and `<Card>`, the `import Card from "<card>"` shorthand, or `<${Card}>`) by its own renderer, as when it is rendered by its tag name: an attribute or attribute tag it does not have is reported, a generic template infers its type parameters (and accepts type arguments), and a recursive attribute tag type no longer reports `Type instantiation is excessively deep`. A name that is one of several templates or strings is still checked against any of their inputs.

- [#623](https://github.com/marko-js/language-server/pull/623) [`cdb1bc1`](https://github.com/marko-js/language-server/commit/cdb1bc163a0a4f34100b39a98c8b509713e883e0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Type check templates faster: the variables a tag's body hoists are now resolved only where something reads them, rather than for every tag. On 9,000 tags this cuts TypeScript's type instantiations by four fifths and check time by about a third.

- [#629](https://github.com/marko-js/language-server/pull/629) [`34cec3a`](https://github.com/marko-js/language-server/commit/34cec3a631ccc1636e7b0970d08000c18ceb09d3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Build against `@marko/compiler` 5.43 and `marko` 5.40, whose taglib discovery reads only what is used. A project without Marko installed is read with them, and the bundled Marko types read a template's input and return types from `Marko.Template` alone. A tag whose `marko.json` entry or `marko-tag.json` fails to load is reported on the tags that use it.

- [#631](https://github.com/marko-js/language-server/pull/631) [`83615c6`](https://github.com/marko-js/language-server/commit/83615c6b637d3f70ee95f12a8867055ab0bf9cc0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read the comments in `marko.json` with the comment stripper Marko's compiler uses, instead of `@luxass/strip-json-comments`, which these packages no longer depend on. It accepts what the compiler accepts: a `/*` left unclosed at the end of the file now leaves `script-lang` unread, as the compiler fails to read that file, and a comment holding whitespace JSON does not allow (eg a non-breaking space) no longer does.

- [#617](https://github.com/marko-js/language-server/pull/617) [`6da4c1f`](https://github.com/marko-js/language-server/commit/6da4c1feac9631152d8f476866741648b355962e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Keep `mtc` from failing with a location-less `Cannot find name 'FancyButton'` for a tag named like an identifier (eg `<FancyButton>` from `components/FancyButton.marko`) when no variable of that name is declared.

- [#614](https://github.com/marko-js/language-server/pull/614) [`f6dd547`](https://github.com/marko-js/language-server/commit/f6dd547d0f1c15e18e3b2a79b5733bfe9805172e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop a template's analysis from throwing on script that Babel recovers into parser-only nodes (eg `tion update(y: number) {}` being typed in a handler that assigns a tag variable), which failed the language server's TypeScript features for the file and crashed `mtc`.

- [#619](https://github.com/marko-js/language-server/pull/619) [`e0db358`](https://github.com/marko-js/language-server/commit/e0db358d89e6d10f43eb784eb46fab1c568f5dcb) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Read the `Marko.Template` overloads of every Marko types file a process loads, not only the first. A project whose types differed from an earlier one's (another runtime, another Marko version, or Marko upgraded while the language server ran) could miss them, leaving its generic templates' `render`/`mount` without their type parameters.

- [#628](https://github.com/marko-js/language-server/pull/628) [`57eef2d`](https://github.com/marko-js/language-server/commit/57eef2d3a0c7dfca73c7cb0bbd892e0b44c5e477) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Check a dynamic tag named by a value typed `Marko.Template<Input>` (eg `<${Tag}>` with `const Tag: Marko.Template<{ value: string }>`) by its input, as a template found by its tag name is: an attribute or attribute tag its input does not have is reported. A value typed `Marko.Template` alone still takes any input, and one of several templates is still checked against any of their inputs.

- [#624](https://github.com/marko-js/language-server/pull/624) [`4b5a9a0`](https://github.com/marko-js/language-server/commit/4b5a9a0d6fdabf2a1f6752930ead04588dc4dcfd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop writing a comment that ends a tag's body into the next tag's generated code, where a trailing `// @ts-ignore` or `// @ts-expect-error` applied to that tag.

- [#613](https://github.com/marko-js/language-server/pull/613) [`0e1c24a`](https://github.com/marko-js/language-server/commit/0e1c24aaff29e5869b1d9f874ecc03d62a6e3d8a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Keep an `if` condition or a `<script>` body that ends in a `//` comment from commenting out the generated code after it, which broke type checking for the rest of the template and made `mtc` report syntax errors with no location.

- [#618](https://github.com/marko-js/language-server/pull/618) [`be61d84`](https://github.com/marko-js/language-server/commit/be61d84304509948567ca70a413f1176461204fe) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Declare `Marko._.voidReturn` in `marko.internal.d.ts` instead of initializing it, so the file type checks in a project without `skipLibCheck` (it reported TS1254, "A 'const' initializer in an ambient context must be a string or numeric literal").

## 2.7.1

### Patch Changes

- [#608](https://github.com/marko-js/language-server/pull/608) [`6d1f577`](https://github.com/marko-js/language-server/commit/6d1f577358e3f0071b41795eecddd1f3c9a49a44) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.18.0, which ends a type at a trailing `void`, reads a TypeScript `!` after an operand as a non-null assertion, reads `delete` as an operator, and reads types in scriptlets, so templates using them are no longer misparsed.

- [#612](https://github.com/marko-js/language-server/pull/612) [`0e40de9`](https://github.com/marko-js/language-server/commit/0e40de929420db5281bfaf84587703ea485bf762) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Require htmljs-parser 5.20.0, which names an open tag that ends before its name (eg a concise line of just `,`, as while typing) instead of leaving it nameless, which failed the whole template's analysis. It also ignores concise lines starting with `;`, reads a concise line starting with `[` as an attribute group, reads concise tag names starting with `-` (eg `-if`), and reports code after a `;` line's html comment.

## 2.7.0

### Minor Changes

- [#588](https://github.com/marko-js/language-server/pull/588) [`9b627df`](https://github.com/marko-js/language-server/commit/9b627df21b63f9aeecd04780b9336ac3b734fa17) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support the `async` shorthand method modifier, eg `<button async onClick() { await save() }>`, so its body type-checks as an async function.

## 2.6.8

### Patch Changes

- [#584](https://github.com/marko-js/language-server/pull/584) [`4e2cedc`](https://github.com/marko-js/language-server/commit/4e2cedc587c45f1991dc42ef1d886540665a0684) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Stop leaking the internal `"~api"` export into generated `.d.marko` files.

## 2.6.7

### Patch Changes

- [#577](https://github.com/marko-js/language-server/pull/577) [`23c88e8`](https://github.com/marko-js/language-server/commit/23c88e878dcae24d13cacf4793a8b63be4bdab0c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update `@marko/compiler` to 5.41.7 and `marko` to 5.39.27.

## 2.6.6

### Patch Changes

- [#575](https://github.com/marko-js/language-server/pull/575) [`c42fed4`](https://github.com/marko-js/language-server/commit/c42fed47194b731f769ac19a5346e6c4128c0940) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Load the shipped `marko.internal.d.ts` from the installed `@marko/language-tools` rather than resolving it from the project being checked, so `mtc` no longer fails with "Could not resolve marko type files." in pnpm projects where `@marko/language-tools` is only a transitive dependency.

## 2.6.5

### Patch Changes

- [#566](https://github.com/marko-js/language-server/pull/566) [`e193905`](https://github.com/marko-js/language-server/commit/e1939050cc5ba6a4a77014c91fa7bc1194458938) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update `@marko/compiler`, `marko`, and `prettier-plugin-marko` to their latest releases.

## 2.6.4

### Patch Changes

- [#559](https://github.com/marko-js/language-server/pull/559) [`68b0ebe`](https://github.com/marko-js/language-server/commit/68b0ebe1ae69d2f5be65b1ad8ce450818df7f98e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Import tags from installed packages by the name their taglib was resolved through, fixing the types for tags installed into a virtual store (eg pnpm).

## 2.6.3

### Patch Changes

- [#547](https://github.com/marko-js/language-server/pull/547) [`58e58ef`](https://github.com/marko-js/language-server/commit/58e58ef96578334c2251812933cab8f674031bb2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade `htmljs-parser` to `^5.12.1`, which fixes a parse error where a `<`/`>` comparison inside a `static`/`server`/`client` function with a return-type annotation was treated as a generic bracket, swallowing the rest of the template (e.g. breaking "Show Extracted Script Output").

## 2.6.2

### Patch Changes

- [#541](https://github.com/marko-js/language-server/pull/541) [`6d688b7`](https://github.com/marko-js/language-server/commit/6d688b7860d36f80a69a343843f4c8892689ac80) Thanks [@vwong](https://github.com/vwong)! - Fix `getComponentName` leaving a trailing `]` in the generated identifier when a component file has a bracketed variant suffix (e.g. `my-button[variant].marko`). The stray `]` produced invalid TypeScript (`const MyButtonVariant] = new …`) which caused TS1005/TS1134/TS1389 parse errors.

## 2.6.1

### Patch Changes

- [#530](https://github.com/marko-js/language-server/pull/530) [`1091b69`](https://github.com/marko-js/language-server/commit/1091b69cd8f95be3aae35560ac0d48ae8c70dc52) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Name the default export of auto-discoverable Marko components (files under a `components`/`tags` directory) after the tag, so auto-imports read `import MyButton from "..."` instead of TypeScript's file-derived `MyButtonMarko` (and `Foo` instead of `index` for `foo/index.marko`).

- [#534](https://github.com/marko-js/language-server/pull/534) [`6450d18`](https://github.com/marko-js/language-server/commit/6450d1855d519922eaf48d91a7cda90afaac4183) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Merge a tag's shorthand class names (`.foo`) with a literal `class` attribute (eg `<button.btn class="foo"/>`) the same way Marko does at compile time, instead of emitting two `class` keys. This removes the spurious "An object literal cannot have multiple properties with the same name" TypeScript error while still type-checking the `class` attribute value against the tag's `class` type.

## 2.6.0

### Minor Changes

- [#527](https://github.com/marko-js/language-server/pull/527) [`e72de5b`](https://github.com/marko-js/language-server/commit/e72de5ba7b6d5478bf6bf62c9400fe2f9c06cbe3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add CSS module support (`*.module.css`, `*.module.scss`, `*.module.less`).

  Importing a CSS module from a `.marko` file now produces a virtual TypeScript module typed from the stylesheet's class and id selectors. This enables completion, hover, go-to-definition, find-references and rename for the imported class/id names, and surfaces type errors for names that do not exist. `@marko/type-check` (`mtc`) checks the same usage and emits the conventional `foo.module.css.d.ts` declaration. In editors, Marko only resolves `*.module.css` imports for `.marko` files — imports in plain `.ts`/`.tsx` files fall through to normal TypeScript resolution (which picks up that emitted declaration, or whatever CSS-modules setup you already use), so Marko never hijacks resolution for non-Marko files.

  Marko's embedded CSS module blocks (`<style/styles>`, including `<style.scss/styles>` etc.) are typed the same way: the tag variable becomes an object of the block's class/id names instead of an `HTMLStyleElement`, so `styles.foo` is type-checked and its references/renames stay in sync with the selectors in the `<style>` block.

## 2.5.64

### Patch Changes

- [`8570e73`](https://github.com/marko-js/language-server/commit/8570e73b357851c2c6ddf66c251249a60db3933e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 2.5.63

### Patch Changes

- [#520](https://github.com/marko-js/language-server/pull/520) [`e986bcb`](https://github.com/marko-js/language-server/commit/e986bcb324fba6b9c19589a3f4578edb7ba6ddd9) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Expose a template's resolved runtime api as a `"~api"` export so tooling can read whether a template uses the `tags` or `class` api (e.g. `import { "~api" as API } from "./template.marko"`) without importing `Input` and the circular dependencies that can cause.

## 2.5.62

### Patch Changes

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix return type extraction when outputting jsdoc.

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix mutaton tracking when a for loop is used without a variable declaration.

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor script extractor to allow for multi in/out source mapping. This allows for hoisted tag variables from multiple sources to all be sourcemapped correctly.

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix scope mutation tracking when assigning with a destructure pattern.

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix overlapping mappings in extractor now always leading to consistent tokens. This was a problem for eg default values which sometimes linked to the value attribute instead of the literal value expression.

- [#512](https://github.com/marko-js/language-server/pull/512) [`35a1050`](https://github.com/marko-js/language-server/commit/35a10509b84a0ae9efddfde2903446f2c50b8de1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor extractor to have "anchor" feature which allows mapping back arbitrary code points from the typescript to arbitrary source code. Previously we relied on injected comment mapping and whitespace copying which was both brittle and noisy.

## 2.5.61

### Patch Changes

- [#507](https://github.com/marko-js/language-server/pull/507) [`3401932`](https://github.com/marko-js/language-server/commit/3401932f256c3e564e1249316a067b4600f709cc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Detect the `Input` type when it is imported into the module scope (eg `import { Input } from "..."` or `import type { Input } from "..."`) instead of only an inline `interface`/`type` declaration.

## 2.5.60

### Patch Changes

- [#500](https://github.com/marko-js/language-server/pull/500) [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix several smaller Windows path handling issues: auto import completion details no longer show absolute paths, go to definition for tags declared in a `marko.json` now jumps to the tag's entry, and tags discovered from npm packages show their package documentation again. Also fix taglib cache invalidation not firing for `marko.json` changes (only `marko-tag.json`) and a stateful regex that could flip the default script language between projects.

- [#500](https://github.com/marko-js/language-server/pull/500) [`4be96c5`](https://github.com/marko-js/language-server/commit/4be96c5b0b894e943170fae387318d43fec511e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix incorrect diagnostic and mapping positions on Windows. File paths are now canonicalized to native separators before script extraction so the generated code (which embeds relative import paths for custom tags) is identical regardless of how the file name was spelled, and extracted snapshot caches now use canonicalized keys so cache eviction works when TypeScript and the file system disagree on path separators.

## 2.5.59

### Patch Changes

- [#495](https://github.com/marko-js/language-server/pull/495) [`5e05dff`](https://github.com/marko-js/language-server/commit/5e05dffdf0d521cf456b7ba27598c98dc6575185) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer intersection for dynamic tag input types to improve type checking performance.

## 2.5.58

### Patch Changes

- [#474](https://github.com/marko-js/language-server/pull/474) [`f988d10`](https://github.com/marko-js/language-server/commit/f988d10b6940ca8b85c2b535d71f258d9d5a4609) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve dynamic attribute tag typings.

- [#472](https://github.com/marko-js/language-server/pull/472) [`df74e9c`](https://github.com/marko-js/language-server/commit/df74e9c6d9abb7407311e33717191243667585a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor language tooling around script parsing and scope tracking to allow for caching.

## 2.5.57

### Patch Changes

- [#468](https://github.com/marko-js/language-server/pull/468) [`2572019`](https://github.com/marko-js/language-server/commit/2572019c8a89c606a4504cd5a43dbdf02fe6995a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Support bound attribute modifier syntax.

## 2.5.56

### Patch Changes

- [#465](https://github.com/marko-js/language-server/pull/465) [`d3aa173`](https://github.com/marko-js/language-server/commit/d3aa1733f4fa4263efc822efc1d0b611041893da) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Bound values with types

## 2.5.55

### Patch Changes

- [#460](https://github.com/marko-js/language-server/pull/460) [`0072196`](https://github.com/marko-js/language-server/commit/0072196d58e1fc414212c9f719547d039adc1fae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade marko, remove babel references.

## 2.5.54

### Patch Changes

- [#458](https://github.com/marko-js/language-server/pull/458) [`c5d7722`](https://github.com/marko-js/language-server/commit/c5d77221bd4b2bd7de40b3fa6bf358e134f45642) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Type narrowing fix for attribute tags

## 2.5.53

### Patch Changes

- [#456](https://github.com/marko-js/language-server/pull/456) [`0750620`](https://github.com/marko-js/language-server/commit/0750620d26299d6e765aea3bb9d2838d3c2a6bda) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with outputting unnecessary const for native tag codegen.

## 2.5.52

### Patch Changes

- [#454](https://github.com/marko-js/language-server/pull/454) [`8a76656`](https://github.com/marko-js/language-server/commit/8a766561410e88f472f981aae162218ffd26dae2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align reading own tag variables within body content with the Marko 6 runtime. (Fixes a regression with recursive define tag types).

## 2.5.51

### Patch Changes

- [#452](https://github.com/marko-js/language-server/pull/452) [`14a5679`](https://github.com/marko-js/language-server/commit/14a5679365cff2918eb6828c567dcea562261e51) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure render level errors map back to tag names.

## 2.5.50

### Patch Changes

- [#448](https://github.com/marko-js/language-server/pull/448) [`d90cea6`](https://github.com/marko-js/language-server/commit/d90cea6f268ad5af7e8157b2c83e6a73910e7650) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix define tag tag var hoisting and other type issues.

## 2.5.49

### Patch Changes

- [`a857d7f`](https://github.com/marko-js/language-server/commit/a857d7fe5a4e98e14e5ee23004364480c2a1a24f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix attr tag typing when tag has any type.

## 2.5.48

### Patch Changes

- [#444](https://github.com/marko-js/language-server/pull/444) [`2337baa`](https://github.com/marko-js/language-server/commit/2337baa2d1e15e3c85e9f07025c746d6d4f16a73) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attr tag types.

## 2.5.47

### Patch Changes

- [#442](https://github.com/marko-js/language-server/pull/442) [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Hoist types from control flow now do not cause the return type of the hoist to be undefined.

- [#442](https://github.com/marko-js/language-server/pull/442) [`38f9374`](https://github.com/marko-js/language-server/commit/38f937470c8bd2f4aacfc0b62c3ecc549d9eb40f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align hoist types to match latest Marko 6.

## 2.5.46

### Patch Changes

- [#439](https://github.com/marko-js/language-server/pull/439) [`7ac4f33`](https://github.com/marko-js/language-server/commit/7ac4f3326d57a783b88ecd2230b08d17380d648f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with identifier bound attributes in a nested scope.

## 2.5.45

### Patch Changes

- [#437](https://github.com/marko-js/language-server/pull/437) [`de8c189`](https://github.com/marko-js/language-server/commit/de8c189f75e1a8b3f9b271872730b56061890a8d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tag var mutation codegen to be separate from scope handling which fixes an issue where some tags change handlers were not being output.

- [#437](https://github.com/marko-js/language-server/pull/437) [`91da58b`](https://github.com/marko-js/language-server/commit/91da58b17cbe0ce95dc169985060be2153c5cab4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Optimize native tag var codegen.

## 2.5.44

### Patch Changes

- [#435](https://github.com/marko-js/language-server/pull/435) [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid using Marko.Out as a type unless class api.

- [#435](https://github.com/marko-js/language-server/pull/435) [`4ed10bd`](https://github.com/marko-js/language-server/commit/4ed10bdf53ba01540577ab5017520784fbcc04d5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve scope hoisting types.

- [#435](https://github.com/marko-js/language-server/pull/435) [`26be418`](https://github.com/marko-js/language-server/commit/26be418cf6775ed17e3cf6166416f66c1b514ed2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ignore change handler param types when defined as non function.

## 2.5.43

### Patch Changes

- [#433](https://github.com/marko-js/language-server/pull/433) [`9ba6f1c`](https://github.com/marko-js/language-server/commit/9ba6f1cc0baed5a27489e4927ee0c4a1ae4bf8e4) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align hoisted tag variable types with marko 6 runtime.

## 2.5.42

### Patch Changes

- [#431](https://github.com/marko-js/language-server/pull/431) [`b47d633`](https://github.com/marko-js/language-server/commit/b47d63314b8e627cd9bebed459e00a94c93a9327) Thanks [@LuLaValva](https://github.com/LuLaValva)! - pnpm support when @marko/compiler is a transitive dependency

## 2.5.41

### Patch Changes

- [#425](https://github.com/marko-js/language-server/pull/425) [`6c4cbda`](https://github.com/marko-js/language-server/commit/6c4cbda7d170f7f9880c8be4ec22062ad6c85ac8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve tags api interop support.

## 2.5.40

### Patch Changes

- [#423](https://github.com/marko-js/language-server/pull/423) [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Relax restrictions on rendering unknown templates.

- [#423](https://github.com/marko-js/language-server/pull/423) [`7f173d6`](https://github.com/marko-js/language-server/commit/7f173d6dc9369f7e2e9fed73500de10bf614e3ae) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Only type check script tag body when in tags api.

## 2.5.39

### Patch Changes

- [#421](https://github.com/marko-js/language-server/pull/421) [`f201739`](https://github.com/marko-js/language-server/commit/f201739f703c8c3f314d6a2cdf3f1f1aa4471866) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with generics applied to external component files.

## 2.5.38

### Patch Changes

- [#418](https://github.com/marko-js/language-server/pull/418) [`67ae86c`](https://github.com/marko-js/language-server/commit/67ae86c463c23c79752ca839bd6dd93ff7884844) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure component file imports are always normalized.

## 2.5.37

### Patch Changes

- [#415](https://github.com/marko-js/language-server/pull/415) [`53d27e5`](https://github.com/marko-js/language-server/commit/53d27e5c37d3fb7f34c1bcc93fdcabe3dd2dee50) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve jsdoc component types.

## 2.5.36

### Patch Changes

- [#413](https://github.com/marko-js/language-server/pull/413) [`1936e3c`](https://github.com/marko-js/language-server/commit/1936e3c1fe3c36fc8c1069a0cbb3a6744b60406b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure component.js file types are always a Marko.Component.

## 2.5.35

### Patch Changes

- [#411](https://github.com/marko-js/language-server/pull/411) [`c0357a1`](https://github.com/marko-js/language-server/commit/c0357a1b22a6f7a70e6603699af82ff6139b94ba) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with d.marko generation for jsdoc Marko files with an external component file.

## 2.5.34

### Patch Changes

- [#410](https://github.com/marko-js/language-server/pull/410) [`d46a5ee`](https://github.com/marko-js/language-server/commit/d46a5eeb831b0a05aed662291c145615f7e93790) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issues with types after a bound attribute.

- [#407](https://github.com/marko-js/language-server/pull/407) [`9f4ffe6`](https://github.com/marko-js/language-server/commit/9f4ffe6b04df6c3451a85c16b9ae8af9a4a0a2c7) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Add until attribute to for

## 2.5.33

### Patch Changes

- [#405](https://github.com/marko-js/language-server/pull/405) [`2e4c2d6`](https://github.com/marko-js/language-server/commit/2e4c2d6f4c4da7919bdb66c6702df5d4809b3279) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow falsy values for <return> tag

## 2.5.32

### Patch Changes

- [#398](https://github.com/marko-js/language-server/pull/398) [`70bb404`](https://github.com/marko-js/language-server/commit/70bb404acd0d5578543d7a4f96d585b5a372d6f2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix if tag scope hoisting.

## 2.5.31

### Patch Changes

- [#395](https://github.com/marko-js/language-server/pull/395) [`5650739`](https://github.com/marko-js/language-server/commit/56507393b51303b4fab44bc58b4243bf206a4c54) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve scope hoisting types.

- [#395](https://github.com/marko-js/language-server/pull/395) [`a2dcef2`](https://github.com/marko-js/language-server/commit/a2dcef201731e62c0e6ef9ce4c0c4d2134590b1b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid applying component class generics in generated tags api types.

## 2.5.30

### Patch Changes

- [#392](https://github.com/marko-js/language-server/pull/392) [`ca1a4b5`](https://github.com/marko-js/language-server/commit/ca1a4b54177d257340c7a453651589ac0df07d1a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

## 2.5.29

### Patch Changes

- [#386](https://github.com/marko-js/language-server/pull/386) [`9930a45`](https://github.com/marko-js/language-server/commit/9930a457c02601e09d3180ea0399cbc18c19446e) Thanks [@vwong](https://github.com/vwong)! - Update Type definitions for for-of loop

- [#391](https://github.com/marko-js/language-server/pull/391) [`4a09275`](https://github.com/marko-js/language-server/commit/4a0927539002d0f8abe4b07b201ec0b9f9408920) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix multi level scope hoisting types.

## 2.5.28

### Patch Changes

- [#384](https://github.com/marko-js/language-server/pull/384) [`5afb642`](https://github.com/marko-js/language-server/commit/5afb642ab5b154f48a1583f994675c0c1bf630c9) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Expose source/generated range helpers and use that when remapping generated traces in mtc.

## 2.5.27

### Patch Changes

- [#380](https://github.com/marko-js/language-server/pull/380) [`f3abd99`](https://github.com/marko-js/language-server/commit/f3abd992e17d005881b2cb6ff676582a3be3b854) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where overwritten native tags were not getting the correct types.

## 2.5.26

### Patch Changes

- [#378](https://github.com/marko-js/language-server/pull/378) [`ef455c3`](https://github.com/marko-js/language-server/commit/ef455c3b1da6d2dbd1a315d5721cf166038ec758) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix return api overloads for tags api components.

## 2.5.25

### Patch Changes

- [#376](https://github.com/marko-js/language-server/pull/376) [`01c4053`](https://github.com/marko-js/language-server/commit/01c40539c1a86540736bf7bd33a051a56affe7fe) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Bump package dependencies.

## 2.5.24

### Patch Changes

- [#370](https://github.com/marko-js/language-server/pull/370) [`985e4f1`](https://github.com/marko-js/language-server/commit/985e4f13c1bd17ab4beea4bb4146801004769d4d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve typings for tag parameters.

## 2.5.23

### Patch Changes

- [#365](https://github.com/marko-js/language-server/pull/365) [`1fc5558`](https://github.com/marko-js/language-server/commit/1fc555848bbed07ca8c15967cbedd7433cca547b) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update caches to be based on translator resolved path instead of compiler path.

## 2.5.22

### Patch Changes

- [#361](https://github.com/marko-js/language-server/pull/361) [`9b54683`](https://github.com/marko-js/language-server/commit/9b546832e7fcc44fc68fff1fb658a790403ab7f9) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type stub issue

## 2.5.21

### Patch Changes

- [#359](https://github.com/marko-js/language-server/pull/359) [`31106f0`](https://github.com/marko-js/language-server/commit/31106f055243697697763b06bd26700da04e1924) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure empty tag name types default to "div".

## 2.5.20

### Patch Changes

- [#357](https://github.com/marko-js/language-server/pull/357) [`9e243c1`](https://github.com/marko-js/language-server/commit/9e243c1c6013e65b0ee1776ac6c38dae1059b191) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix TS for `<for of>` loops

## 2.5.19

### Patch Changes

- [#351](https://github.com/marko-js/language-server/pull/351) [`aa8d9d5`](https://github.com/marko-js/language-server/commit/aa8d9d5ae7b9bfb36741d53ad1ecf9179fa6aa8a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix HTML comments that contain `*/`

- [#353](https://github.com/marko-js/language-server/pull/353) [`4e3d8b8`](https://github.com/marko-js/language-server/commit/4e3d8b84e2f0461c6b3706aa265b6552b51848c5) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix semicolon bug

## 2.5.18

### Patch Changes

- [#349](https://github.com/marko-js/language-server/pull/349) [`4ec0467`](https://github.com/marko-js/language-server/commit/4ec0467ab39b7ea8309535860149194ded45ed68) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix tag vars in unreachable bodies

## 2.5.17

### Patch Changes

- [#346](https://github.com/marko-js/language-server/pull/346) [`71b049b`](https://github.com/marko-js/language-server/commit/71b049b5ab573aab953b58799fcbcbe3babbde6a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - A11y liter: remove false positives for empty-heading rule

- [#348](https://github.com/marko-js/language-server/pull/348) [`70494a1`](https://github.com/marko-js/language-server/commit/70494a14fbcb61c69e8ba740718d6c70000c1b61) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix setters to tag vars in parent scopes in presence of tag params

## 2.5.16

### Patch Changes

- [#344](https://github.com/marko-js/language-server/pull/344) [`ed43a8d`](https://github.com/marko-js/language-server/commit/ed43a8d40cdac6c9e8f5511e7daf74d480c190fb) Thanks [@rturnq](https://github.com/rturnq)! - Ignore types for non-Marko templates to remove errors for missing types

## 2.5.15

### Patch Changes

- [#342](https://github.com/marko-js/language-server/pull/342) [`263a8f5`](https://github.com/marko-js/language-server/commit/263a8f56fa1d2ae169a6aa8760308c508bd27d2e) Thanks [@rturnq](https://github.com/rturnq)! - Reduce recursion in complex input types to prevent excessive depth errors

## 2.5.14

### Patch Changes

- [#340](https://github.com/marko-js/language-server/pull/340) [`4607c2d`](https://github.com/marko-js/language-server/commit/4607c2d476bf756a8b7d6f128d9ffffb1673e5d8) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where tag var mutations at multiple levels were causing higher levels to be non writable.

## 2.5.13

### Patch Changes

- [#338](https://github.com/marko-js/language-server/pull/338) [`7226d59`](https://github.com/marko-js/language-server/commit/7226d5922e4c61e367e9e1fad2625fb836170a75) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Avoid outputting `component` related code when targeting tags api.

## 2.5.12

### Patch Changes

- [#336](https://github.com/marko-js/language-server/pull/336) [`a4954b6`](https://github.com/marko-js/language-server/commit/a4954b67084889e8eaf3841aa504237bf6e70036) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type narrowing for attr tags, reducing need for `as const`

## 2.5.11

### Patch Changes

- [#334](https://github.com/marko-js/language-server/pull/334) [`b87f4b2`](https://github.com/marko-js/language-server/commit/b87f4b2970c02c1e84cdc0d688eca4fcb3523e96) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix some flawed boolean logic

## 2.5.10

### Patch Changes

- [#332](https://github.com/marko-js/language-server/pull/332) [`f21cfe4`](https://github.com/marko-js/language-server/commit/f21cfe40011b6d706d3890546d69d75a4f927545) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix TypeScript for nested attribute tags in for-of loops

## 2.5.9

### Patch Changes

- [#330](https://github.com/marko-js/language-server/pull/330) [`808a3b5`](https://github.com/marko-js/language-server/commit/808a3b5b4b6c02926066465e348cab0ec18d5798) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve fallback for dynamic tag.

## 2.5.8

### Patch Changes

- [#328](https://github.com/marko-js/language-server/pull/328) [`091726b`](https://github.com/marko-js/language-server/commit/091726b9f6347e5c27284c12ecdfcf6e319f3f13) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve attribute tag type generation and completions.

## 2.5.7

### Patch Changes

- [#326](https://github.com/marko-js/language-server/pull/326) [`b65c79b`](https://github.com/marko-js/language-server/commit/b65c79bd5afb960129a00d1455048d51a5d9800a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix type issue in the internal language tool types.

## 2.5.6

### Patch Changes

- [#324](https://github.com/marko-js/language-server/pull/324) [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve body content processing for tags api.

- [#324](https://github.com/marko-js/language-server/pull/324) [`258fa7a`](https://github.com/marko-js/language-server/commit/258fa7a712970fcfc20abf558a332f6bed3abde5) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve repeated attribute tag processing.

## 2.5.5

### Patch Changes

- [#322](https://github.com/marko-js/language-server/pull/322) [`c99ca6c`](https://github.com/marko-js/language-server/commit/c99ca6c448da7ed5adbe260752856efd53fb4353) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve `<for>` tag codegen and types.

## 2.5.4

### Patch Changes

- [#320](https://github.com/marko-js/language-server/pull/320) [`b806534`](https://github.com/marko-js/language-server/commit/b806534db87002674dcf56141876b0953e52b350) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade all deps.

## 2.5.3

### Patch Changes

- [#316](https://github.com/marko-js/language-server/pull/316) [`11f8953`](https://github.com/marko-js/language-server/commit/11f89532b330e31621cbbc6fe5bda11e0128788d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Allow await inside script tags.

## 2.5.2

### Patch Changes

- [#314](https://github.com/marko-js/language-server/pull/314) [`a839384`](https://github.com/marko-js/language-server/commit/a8393841d60a29341e3c2854378246e653c1749f) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure script tags are only processed as javascript when they contain no other attributes or placeholders in the body content.

## 2.5.1

### Patch Changes

- [#311](https://github.com/marko-js/language-server/pull/311) [`7019798`](https://github.com/marko-js/language-server/commit/701979852ae652bb4afc0aff62dc46638d795606) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix catastrophic backtracking in some regexps.

## 2.5.0

### Minor Changes

- [#309](https://github.com/marko-js/language-server/pull/309) [`6f91eec`](https://github.com/marko-js/language-server/commit/6f91eec8bde53e62f833faf56ad31db84b4d8288) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Include script tag contents in script output.

### Patch Changes

- [#309](https://github.com/marko-js/language-server/pull/309) [`d51d086`](https://github.com/marko-js/language-server/commit/d51d086bc8b69219016546e913c1dd1aff02f0a1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add highlighting for html-script and html-style tags.

## 2.4.8

### Patch Changes

- [#307](https://github.com/marko-js/language-server/pull/307) [`38b62ec`](https://github.com/marko-js/language-server/commit/38b62ecfd5d3b444772194e8dbeae216f1c617f2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update core tag names to align with Marko 6.

## 2.4.7

### Patch Changes

- [#305](https://github.com/marko-js/language-server/pull/305) [`2414702`](https://github.com/marko-js/language-server/commit/241470257cead224f48ab7e2b533c858de3dccc1) Thanks [@LuLaValva](https://github.com/LuLaValva)! - `client` and `server` statements, `satisfies` keyword, explicit type annotations on `let`

## 2.4.6

### Patch Changes

- [#304](https://github.com/marko-js/language-server/pull/304) [`124ad10`](https://github.com/marko-js/language-server/commit/124ad10b8ccc05c716e727fff2eacf83b320520d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve script parsing performance.

- [#304](https://github.com/marko-js/language-server/pull/304) [`f3ca04a`](https://github.com/marko-js/language-server/commit/f3ca04a36216a5484bb972acb1b19f3cc54ca367) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update deps.

## 2.4.5

### Patch Changes

- [#292](https://github.com/marko-js/language-server/pull/292) [`f46beb1`](https://github.com/marko-js/language-server/commit/f46beb15c36450a8e7f7b61edfc3db6738c6bc32) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 2.4.4

### Patch Changes

- [#290](https://github.com/marko-js/language-server/pull/290) [`9c5ad9b`](https://github.com/marko-js/language-server/commit/9c5ad9b9dd7e6944079f98e8e6ec804b00a8dd3d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps.

## 2.4.3

### Patch Changes

- [#288](https://github.com/marko-js/language-server/pull/288) [`bfbdd4b`](https://github.com/marko-js/language-server/commit/bfbdd4b18c28ce77ec62f51a6646f6fc42c613c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps

## 2.4.2

### Patch Changes

- [#286](https://github.com/marko-js/language-server/pull/286) [`f585449`](https://github.com/marko-js/language-server/commit/f585449654947fe82fb0a56cc4e8a443589e574c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Revert change to renderBody codegen which caused a regression with the `<await>` tag.

## 2.4.1

### Patch Changes

- [#284](https://github.com/marko-js/language-server/pull/284) [`f2f3c2c`](https://github.com/marko-js/language-server/commit/f2f3c2cb03d07052e78315ad3a0c43fa33a1828e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix type errors with nested conditional change

## 2.4.0

### Minor Changes

- [#281](https://github.com/marko-js/language-server/pull/281) [`aff5f68`](https://github.com/marko-js/language-server/commit/aff5f68db713660665149e266b6d19ac9d658d84) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align attribute tag type generation with new types from Marko core.

### Patch Changes

- [#277](https://github.com/marko-js/language-server/pull/277) [`2f0f701`](https://github.com/marko-js/language-server/commit/2f0f70142b6abd6a6f58991babf578dc7c621a99) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow type narrowing when attr tags are in for loops

- [#279](https://github.com/marko-js/language-server/pull/279) [`2ad9437`](https://github.com/marko-js/language-server/commit/2ad943706818e3a02229b478544c67a38c54f922) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade deps, fix issues related to recent typescript changes.

- [#279](https://github.com/marko-js/language-server/pull/279) [`aefe17d`](https://github.com/marko-js/language-server/commit/aefe17de52172078bfe611a4b6c065a1530a822e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update local variable tag name interpolation to align with Marko 6 and only support PascalCase identifiers.

- [#280](https://github.com/marko-js/language-server/pull/280) [`abbb30a`](https://github.com/marko-js/language-server/commit/abbb30ae2343aa46e8c9d10040e9082ad4b32cea) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Align tag arguments type generation with Marko 6.

## 2.3.1

### Patch Changes

- [#273](https://github.com/marko-js/language-server/pull/273) [`6f1932f`](https://github.com/marko-js/language-server/commit/6f1932f438dc80efc607c3e258ff2ba9c3f696f7) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Ignore modifiers in html extractor

## 2.3.0

### Minor Changes

- [#264](https://github.com/marko-js/language-server/pull/264) [`44cddf7`](https://github.com/marko-js/language-server/commit/44cddf78022568e74c9f4794278de804c925f93e) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Allow formatting with forced mode

## 2.2.6

### Patch Changes

- [#262](https://github.com/marko-js/language-server/pull/262) [`521a0da`](https://github.com/marko-js/language-server/commit/521a0da14c4dddec61ab324972b6764a60714b9e) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with typescript output when using static attr tags, dynamic attr tags and a renderBody all together.

## 2.2.5

### Patch Changes

- [#258](https://github.com/marko-js/language-server/pull/258) [`b7c4fe8`](https://github.com/marko-js/language-server/commit/b7c4fe8e0cbc4c38788073c36681a4038f3f0afe) Thanks [@LuLaValva](https://github.com/LuLaValva)! - prevent $signal from being declared but never read

## 2.2.4

### Patch Changes

- [#257](https://github.com/marko-js/language-server/pull/257) [`4a90968`](https://github.com/marko-js/language-server/commit/4a90968ae6ab45c4506778666c4fab35797150fe) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add typeings for $signal variable in tags api.

- [#255](https://github.com/marko-js/language-server/pull/255) [`7580d1d`](https://github.com/marko-js/language-server/commit/7580d1d7ffde619ba33f9bfd295c0e67e295d9c3) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update dependencies.

## 2.2.3

### Patch Changes

- [#251](https://github.com/marko-js/language-server/pull/251) [`1a614e7`](https://github.com/marko-js/language-server/commit/1a614e7ed24006010087ad02ce92c88fb5414f43) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update dependencies

- [#251](https://github.com/marko-js/language-server/pull/251) [`36a769c`](https://github.com/marko-js/language-server/commit/36a769cbf8c81caa7a22cce9b22b5688c9a0950a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Only inject component method completions for event handler attributes. Fixes issue with `no-update-if` directive.

## 2.2.2

### Patch Changes

- [#248](https://github.com/marko-js/language-server/pull/248) [`64478f6`](https://github.com/marko-js/language-server/commit/64478f68cbf216a8eb27153bf2f8eab61a61dfc2) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix regex for component filenames

## 2.2.1

### Patch Changes

- [#244](https://github.com/marko-js/language-server/pull/244) [`8132732`](https://github.com/marko-js/language-server/commit/813273297542cf1bcedb7a003fa8848a350ffea3) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Fix types for imported d.marko files

## 2.2.0

### Minor Changes

- [#241](https://github.com/marko-js/language-server/pull/241) [`842b5ba`](https://github.com/marko-js/language-server/commit/842b5ba18ca9efd559df45b710df77a6201609bc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Automatically add `.js` extensions where necessary in files output by `@marko/type-check` to work better with native es modules.

## 2.1.11

### Patch Changes

- [#237](https://github.com/marko-js/language-server/pull/237) [`a59b23d`](https://github.com/marko-js/language-server/commit/a59b23da89ce721dad3d1529d4894362861f7698) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where mtc was striping `Input` type if it was an empty interface with an extends clause.

- [#237](https://github.com/marko-js/language-server/pull/237) [`b0f43ce`](https://github.com/marko-js/language-server/commit/b0f43ce0a2bda2b80f98ef55d2d3346f12b9f960) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Correctly resolve ts errors related to Symbol.iterator in the template.

## 2.1.10

### Patch Changes

- [#235](https://github.com/marko-js/language-server/pull/235) [`4524d4c`](https://github.com/marko-js/language-server/commit/4524d4cb3ce2882c14913dd8e4847de1c013543c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Surface errors from default export at the top of the Marko file.

## 2.1.9

### Patch Changes

- [#231](https://github.com/marko-js/language-server/pull/231) [`52187ac`](https://github.com/marko-js/language-server/commit/52187acf6c14cd049b6b68c93436830a53a45de6) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix missing package dependency for language-tools package

## 2.1.8

### Patch Changes

- [#229](https://github.com/marko-js/language-server/pull/229) [`6c7e1a9`](https://github.com/marko-js/language-server/commit/6c7e1a97d3177411d7a4145d634da999c50748bd) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add `by` attribute types for `<for>` tag.

## 2.1.7

### Patch Changes

- [#221](https://github.com/marko-js/language-server/pull/221) [`f2646bd`](https://github.com/marko-js/language-server/commit/f2646bd4be9e2fa3f5ab5a05737b9d233d64943a) Thanks [@LuLaValva](https://github.com/LuLaValva)! - Improve axe-core linter

- [#224](https://github.com/marko-js/language-server/pull/224) [`a60e2f9`](https://github.com/marko-js/language-server/commit/a60e2f9297f63730235cc84b8f592156141f0801) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade package dependencies

## 2.1.6

### Patch Changes

- [#219](https://github.com/marko-js/language-server/pull/219) [`301bdf4`](https://github.com/marko-js/language-server/commit/301bdf420bf636250b3213ec6bbcd912ad9a338c) Thanks [@LuLaValva](https://github.com/LuLaValva)! - fix in attribute tags within if statements

## 2.1.5

### Patch Changes

- [#212](https://github.com/marko-js/language-server/pull/212) [`5fbd91d`](https://github.com/marko-js/language-server/commit/5fbd91de84d331c945de4dd4dcd931c9769ff788) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When considering if a Marko file should be parsed as typescript, it will now default to typescript for any file containing `tsconfig`. Previously this would exclusively match `tsconfig.json` which would fail with files like `tsconfig.build.json`.

- [#214](https://github.com/marko-js/language-server/pull/214) [`97787c2`](https://github.com/marko-js/language-server/commit/97787c2be4d136e335664b0aa9252916125c6f63) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 2.1.4

### Patch Changes

- [#209](https://github.com/marko-js/language-server/pull/209) [`dbcee5a`](https://github.com/marko-js/language-server/commit/dbcee5a387bcb58cad93624ec7f3982b27fc093a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#209](https://github.com/marko-js/language-server/pull/209) [`374392e`](https://github.com/marko-js/language-server/commit/374392e78f82671c065426726ff420e90ddf6148) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where directory names instead of file names were being passed to `createRequire` causing some lookups to be one directory too high and missing resolving installed modules.

## 2.1.3

### Patch Changes

- [#204](https://github.com/marko-js/language-server/pull/204) [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fallback to loading compiler relative to the Marko runtime if not hoisted.

- [#204](https://github.com/marko-js/language-server/pull/204) [`6c97a4a`](https://github.com/marko-js/language-server/commit/6c97a4a68cfb17152b78882949033991778bb1c1) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - When no default compiler registered, avoid swallowing original error when unable to load compiler.

## 2.1.2

### Patch Changes

- [#200](https://github.com/marko-js/language-server/pull/200) [`e05c6f6`](https://github.com/marko-js/language-server/commit/e05c6f622730160e05581552df6e5bf4bb64ce57) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue with default compiler not being found.

## 2.1.1

### Patch Changes

- [#197](https://github.com/marko-js/language-server/pull/197) [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Lazily load the default compiler and translator.

- [#197](https://github.com/marko-js/language-server/pull/197) [`ab2da8c`](https://github.com/marko-js/language-server/commit/ab2da8c274cc35d7a1a538a9b5c96fd40c79b796) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Move @marko/compiler to a peerDependency of @marko/type-check to avoid conflicts.

## 2.1.0

### Minor Changes

- [#189](https://github.com/marko-js/language-server/pull/189) [`e7f82cc`](https://github.com/marko-js/language-server/commit/e7f82ccbb9d91b2327809dad4343cee1ab01d62d) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Add accessibility linting for Marko templates.

## 2.0.11

### Patch Changes

- [#186](https://github.com/marko-js/language-server/pull/186) [`5992e17`](https://github.com/marko-js/language-server/commit/5992e174e64d7106b73a51c878745b84293b3588) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where @marko/type-check was emitting files within node_modules.

## 2.0.10

### Patch Changes

- [#183](https://github.com/marko-js/language-server/pull/183) [`f2c791a`](https://github.com/marko-js/language-server/commit/f2c791af24690ec8d6d7155c6a6d7ed6b6b373e7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix importing a commonjs component file with JSDOC type generation.

## 2.0.9

### Patch Changes

- [#181](https://github.com/marko-js/language-server/pull/181) [`15cf245`](https://github.com/marko-js/language-server/commit/15cf245555148a07a20ccd3f08a855cc41364260) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fixes an issue where Marko files within node_modules without an explicit `marko.json` were not being loaded. Internally this switches to a new api that should not be tripped up by either export maps and / or a missing `marko.json` when trying to resolve Marko files.

## 2.0.8

### Patch Changes

- [#179](https://github.com/marko-js/language-server/pull/179) [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - The format command should now propely output export statements which can be parsed by the Marko parser.

- [#179](https://github.com/marko-js/language-server/pull/179) [`b743baa`](https://github.com/marko-js/language-server/commit/b743baa9047b6b6eace64c808b5f913cf0864133) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Downgrade the strip-json-comments module to match the version used by Marko. The latest version does not work in commonjs environments.

## 2.0.7

### Patch Changes

- [#171](https://github.com/marko-js/language-server/pull/171) [`6259092`](https://github.com/marko-js/language-server/commit/625909231a4e00d0cf9c4669ab1b470d905028d2) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where trailing commas in the arguments of some tags would produce invalid typescript.

## 2.0.6

### Patch Changes

- [#167](https://github.com/marko-js/language-server/pull/167) [`bf5f285`](https://github.com/marko-js/language-server/commit/bf5f2859eefdb5e4817c0122ef9324372c5dbc0a) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Strip out attribute modifiers from typescript output.

- [#167](https://github.com/marko-js/language-server/pull/167) [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where scriptlets were not able to be mixed with attribute tags.

- [#167](https://github.com/marko-js/language-server/pull/167) [`1be5a8b`](https://github.com/marko-js/language-server/commit/1be5a8b28a7a4171c9a28032107ed323153b8568) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where else/else-if tags with attribute tags were getting incorrect completions.

## 2.0.5

### Patch Changes

- [#164](https://github.com/marko-js/language-server/pull/164) [`50e43f1`](https://github.com/marko-js/language-server/commit/50e43f1387ebbcfb36c8120b7e9e1ce5b7b937ce) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 2.0.4

### Patch Changes

- [#162](https://github.com/marko-js/language-server/pull/162) [`67ef015`](https://github.com/marko-js/language-server/commit/67ef0151af21ac9773af36fe7f1ccc20428bf162) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

- [#162](https://github.com/marko-js/language-server/pull/162) [`52bc92f`](https://github.com/marko-js/language-server/commit/52bc92fffdd866f6b826cad4c55bb100b2513a72) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Ensure Marko directives added to all tag input types.

## 2.0.3

### Patch Changes

- [#160](https://github.com/marko-js/language-server/pull/160) [`a0e13d8`](https://github.com/marko-js/language-server/commit/a0e13d884c70fb3b1d6d8e5bf3fa39c35b1123a0) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix issue where some renderer types were not being constrained enough.

## 2.0.2

### Patch Changes

- [#158](https://github.com/marko-js/language-server/pull/158) [`de0df11`](https://github.com/marko-js/language-server/commit/de0df11ac522b41a0942d0791b69bc7d209aca9c) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade dependencies.

## 2.0.1

### Patch Changes

- [#153](https://github.com/marko-js/language-server/pull/153) [`c147a8e`](https://github.com/marko-js/language-server/commit/c147a8eb4c12adde889316c2349df60f26ce4291) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Fix regression that caused ts-plugin to crash and a failure to resolve the internal Marko types.

## 2.0.0

### Major Changes

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Refactor script extractor and expose Processor helpers (shared between CLI and language server)

### Patch Changes

- [#151](https://github.com/marko-js/language-server/pull/151) [`25e4131`](https://github.com/marko-js/language-server/commit/25e41314e9d93f89c92ae015bbdc8a9381f66610) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade internal dependencies

## 1.0.3

### Patch Changes

- [#148](https://github.com/marko-js/language-server/pull/148) [`e823df5`](https://github.com/marko-js/language-server/commit/e823df5d8c54aecc0dac7476848d89920896b628) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - No longer use a default `Input` type of `Component['input']` for inline class components.

## 1.0.2

### Patch Changes

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Prefer only importing external components files as a type.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Update attr tag generation to be inline with https://github.com/marko-js/marko/pull/1909.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Remove `resolve-from` as a dependency.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Upgrade internal dependencies.

- [#146](https://github.com/marko-js/language-server/pull/146) [`6dcc3b6`](https://github.com/marko-js/language-server/commit/6dcc3b60df36e72e0de1c11611002df7aa0933aa) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve `Input` default types when working inferred from a class / component file.

## 1.0.1

### Patch Changes

- [#142](https://github.com/marko-js/language-server/pull/142) [`0f14402`](https://github.com/marko-js/language-server/commit/0f14402328f86ab123cdbf098cf850620a0e76b7) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Improve typing of @marko/run projects.

## 1.0.0

### Major Changes

- [#132](https://github.com/marko-js/language-server/pull/132) [`0fbdfa3`](https://github.com/marko-js/language-server/commit/0fbdfa330a3ca7acc84d5f58b939e18b4fe48abc) Thanks [@DylanPiercey](https://github.com/DylanPiercey)! - Adds TypeScript support.
