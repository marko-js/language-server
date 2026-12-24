# Marko Type Check (@marko/type-check)

Builds a Marko project with TypeScript 7 and ships its templates.

TypeScript itself type checks `.marko` files and emits their declarations
through the [`@marko/language-tools` content mapper](../language-tools#type-checking-marko-with-typescript).
What it does not do is emit the templates: `mtc` runs the build, then writes
each template, with its TypeScript removed, next to the emitted JavaScript.

## Installation

```sh
npm install --save-dev typescript@latest @marko/language-tools @marko/type-check
```

`mtc` requires TypeScript or [tsrs](https://github.com/oxc-project/tsrs) 7.1
or later. A project that keeps an older `typescript` for tools that need one (eg
`typescript-eslint`) can install either beside it: `tsrs`, which `mtc` uses
wherever it is installed, or TypeScript 7 as `@typescript/native`:

```sh
npm install --save-dev @typescript/native@npm:typescript@latest
```

`tsconfig.json` must name the content mapper:

```jsonc
{
  "compilerOptions": {
    "declaration": true, // emits `x.d.marko.ts` beside each template
    "outDir": "dist",
    "rootDir": "src",
  },
  "contentMappers": [
    { "package": "@marko/language-tools", "extensions": [".marko"] },
  ],
  "include": ["src"],
}
```

Without an `outDir` or `declarationDir`, declarations are emitted beside the
templates, where the next build would fail with TS5055 if `include` matches them:
exclude them, with `"exclude": ["**/*.d.marko.ts"]`.

To emit the JavaScript files of a template (eg a `component.js` or `style.js`
beside it), set `allowJs`.

## Usage

```sh
mtc [project...] [tsc --build options]
```

- Each `project` is a `tsconfig.json` or `jsconfig.json`, or a directory with
  one (default: the nearest one from the current directory; `-p` works too).
- Anything else goes to `tsc --build`, eg `mtc --verbose` or `mtc --force`,
  and `mtc` reads the options below as `tsc` does, in any case.

`mtc` runs `tsc --build --runExternalCode` (or `tsrs --build`), so type errors,
project references and incremental builds behave as they do with `tsc`. Then,
for each project that emits JavaScript, it writes each of its templates,
including any it only imports, to `outDir` with its types stripped
(rewriting relative `.ts` imports to `.js`, as TypeScript's
`rewriteRelativeImportExtensions` does), once TypeScript has emitted the
project; a template unchanged since it was written is skipped.
A legacy `x.d.marko` written by hand beside a template ships as is, in place
of the declaration TypeScript emits. A project's own template is otherwise
typed from its source, whatever `x.d.marko.ts` is beside it; one its config
does not include is typed by that `x.d.marko.ts`, which ships as is.

A build is refused when an output would overwrite a template it reads, or when
two templates would be written to one file.

- `--clean` also removes the output of each current template, and `--dry` writes
  none. As with `tsc`, the output of a template since renamed or deleted stays:
  empty the output directory before publishing, and build with `--force` if the
  build info is not in it.
- `--force` also rewrites every template, eg after updating Marko.
- `--watch` is not supported: run `tsc --build --watch --runExternalCode` (or
  `tsrs`) to type check as files change.

`tsc --noEmit --runExternalCode` type checks too, but can miss a mistake in a
template's markup (eg an unclosed tag), which `mtc` reports when it writes the
template. Neither reports the rest of what Marko's compiler checks (eg an
unknown tag): that comes from compiling the templates.

## Output

For `src/tags/counter.marko`:

- `dist/tags/counter.marko`: the template, types stripped.
- `dist/tags/counter.d.marko.ts`: its declaration, emitted by TypeScript.

A project using the package types the template from the declaration beside
it, through the content mapper; without the mapper, TypeScript finds the
declaration for a `.marko` import when `allowArbitraryExtensions` is on.

## Upgrading from version 3

TypeScript 7 builds the project now, and the tsconfig decides what it does:

- Name the content mapper in it, as above, and install `@marko/language-tools`
  in the project itself. List `.module.css` too if templates import CSS modules,
  and include `.marko-run/*` in a `@marko/run` project.
- `mtc` no longer turns on `allowJs`, `composite`, `incremental`, `declaration`,
  `skipLibCheck` or `isolatedModules`. Set the ones the project relies on.
- Set `"module": "preserve"` and `"moduleResolution": "bundler"`, since a bundler
  loads templates. `nodenext` can leave those of a package without
  `"type": "module"` untyped.
- `mtc` exits as `tsc --build` does: with 2 when type errors did not stop it
  from emitting.
- TypeScript 7 does not read Yarn Plug'n'Play installs: use
  `nodeLinker: node-modules`.

## License

MIT
