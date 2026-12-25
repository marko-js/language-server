# AGENTS.md

## Repo overview

Monorepo for the Marko Language Server and related tooling. Four pnpm workspaces under `packages/`:

| Package           | Published as                                | Purpose                                                                                                       |
| ----------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `language-tools`  | `@marko/language-tools`                     | Core extraction/analysis of Marko files, and the TypeScript 7 content mapper for `.marko` (leaf dependency)   |
| `language-server` | `@marko/language-server`                    | LSP implementation of Marko's own features; depends on language-tools                                         |
| `type-check`      | `@marko/type-check`                         | `mtc`: runs `tsc --build`, then writes type stripped templates; depends on language-tools                     |
| `vscode`          | `marko-vscode` (VS Code extension, private) | VS Code client; registers `.marko` with TypeScript 7's extension; depends on language-server + language-tools |

## Scope

TypeScript 7.1 reads `.marko` files itself through the content mapper in `language-tools` (`src/content-mapper/`), named in a project's tsconfig `contentMappers`: `tsc --runExternalCode` type checks templates and TypeScript's own language server provides TypeScript features in them. The script extractor writes TypeScript's span map as it generates the code (`src/util/span-map-writer.ts`); how TypeScript reads a span map decides what an editor shows, so mapping changes are verified through TypeScript (see Test).

The Marko language server answers questions about Marko itself: tags, attributes, formatting, compiler diagnostics, and the HTML and CSS in templates. It does not embed TypeScript.

## Build

TypeScript emits **only `.d.ts` files** (`emitDeclarationOnly: true`); esbuild (and package build scripts) produce the actual JS bundles.

**Build order matters** due to project references:

```
language-tools -> language-server -> vscode
language-tools -> type-check
```

Commands:

- `pnpm run build` -- production build of all packages (sets `NODE_ENV=production`)
- `pnpm run build:dev` -- builds only the vscode extension (inlines language-tools from source, self-contained for dev)
- `pnpm exec tsc -b --force` -- the full type check: `tsc -b` decides a project is up to date from its own sources, so after changing dependencies (whose typings it does not watch) force it, as CI's clean build does

The vscode build is the most complex: it bundles 4 entry points (the client, the server, the content mapper it contributes for templates outside a configured project, and tests), copies `marko.internal.d.ts` and Marko's runtime types into `dist/`, drops the prettier plugins it does not use, and minifies in production. jsdom's sync-XHR worker, which cannot be bundled, is removed by `patches/jsdom@*.patch` (pnpm `patchedDependencies`).

TypeScript 7 is the `typescript-7` alias: the root's `tsc` (so `tsc -b` in `pnpm run build`), what the tests run, and the `typescript-7/vscode` and `typescript-7/sync` types. TypeScript 6 (`typescript`) is what typescript-eslint needs (its peer range stops below 6.1) and what `internal-types.test.ts` checks `marko.internal.d.ts` with.

## Test

**Build is always required before testing.** `pnpm test` at root runs `pnpm run build && pnpm -r --if-present run test`.

### language-server (mocha + mocha-snap)

```sh
# Run tests (build first)
pnpm --filter @marko/language-server run test

# Update snapshots
pnpm --filter @marko/language-server run test:update

# Shortcut: build deps + run with --update
pnpm run test:server
```

- Fixture-based: directories under `src/__tests__/fixtures/` contain `.marko` files
- `^?` markers in `.marko` files define hover-test positions
- Each fixture snapshot combines this server's results with TypeScript 7's language server (`tsc --lsp`, driven by `src/__tests__/util/ts-server.ts`) reading the fixture through the content mapper, as an editor would; `fixtures/tsconfig.json` names the mapper. Language-tools must be built first, since TypeScript runs its `dist/content-mapper.js`
- The script output snapshot (`index.ts`/`index.js`) is the mapper's output for the template
- Snapshots stored as individual files in `__snapshots__/` dirs (not a single snapshot file)
- `--update` flag overwrites snapshots instead of comparing
- `.mocharc.json` requires `tsx` and `mocha-snap`; timeout is 10s

### vscode (@vscode/test-electron)

```sh
pnpm --filter marko-vscode run test
```

- Launches VS Code Insiders (downloaded automatically)
- Tests run inside the Electron process with programmatic Mocha
- Uses `snap.inline()` for inline snapshot assertions
- The build runs automatically before tests (`test.mts` imports `build.mts`)

### type-check (mocha + mocha-snap)

```sh
pnpm --filter @marko/type-check run test
```

- Builds each project under `src/__tests__/fixtures/` with `mtc` (TypeScript 7) and snapshots what it emits, then type checks a project consuming the output as a published package

### language-tools

```sh
pnpm --filter @marko/language-tools run test
pnpm --filter @marko/language-tools run bench   # BENCH=1 mocha ...
```

## Lint and format

`pnpm run lint` runs eslint -> prettier (check).
`pnpm run format` runs eslint --fix -> prettier --write.

Key lint rules:

- `eslint-plugin-simple-import-sort` enforces sorted imports/exports (auto-fixable)
- Prettier formats `.ts`, `.js`, `.json`, `.md`, `.yml`, `*rc` files

Pre-commit hook (husky + lint-staged): runs `eslint --fix` + `prettier --write` on staged `.ts` files, `prettier --write` on other file types.

## CI

GitHub Actions on `main` push and PRs:

- **build** job: `pnpm install --frozen-lockfile`, then `pnpm run build` and `pnpm run lint`
- **test** job: `pnpm install --frozen-lockfile && xvfb-run -a pnpm test` (Node 22 + 24 matrix)
- **release** job: changesets-based, publishes to npm + VS Code marketplace (Open VSX is on hold, see `packages/vscode/release.mts`)

Note: CI tests run under `xvfb-run` because vscode tests need a display server.

## Changesets

Uses `@changesets/cli` for versioning and releases:

- `pnpm run change` -- add a changeset
- `pnpm run @ci:version` -- apply changesets and update lockfile (CI does this in the release PR)
- Base branch: `main`

## Conventions

- ESM-first source code, but esbuild produces CJS (and ESM for library packages)
- `dist/` is the build output directory for all packages (gitignored)
- `pnpm-lock.yaml` is the lockfile (pnpm workspaces; see `pnpm-workspace.yaml`)
- Node 22+ required for development (CI tests on 22 and 24)

## Agent feedback

Anything actionable but out of scope for the current task (suspected bug, cleanup, perf or size win, tooling friction, confusing code) must be filed in [`agent-feedback/`](agent-feedback/README.md) before finishing. Never drop it silently. Never fix it inside an unrelated diff.
