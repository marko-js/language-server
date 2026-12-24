---
"@marko/language-tools": major
---

Add a TypeScript 7.1 content mapper for `.marko` files. Naming it in a tsconfig's `contentMappers` (`{ "package": "@marko/language-tools", "extensions": [".marko"] }`) makes `tsc --runExternalCode` type check templates and, with `declaration` on, emit their declarations (`x.d.marko.ts`), lets `.ts` files import templates with their types, and gives TypeScript's own language server hover, completion, definitions, references, rename and diagnostics inside templates. It replaces `@marko/ts-plugin`: remove that from a tsconfig's `compilerOptions.plugins` and add the mapper.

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
