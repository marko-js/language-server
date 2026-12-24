---
type: dx
impact: med
effort: med
site: packages/language-tools/package.json › bench
---

# Give `@marko/language-tools` a bench that measures type-checking cost

`pnpm --filter @marko/language-tools run bench` runs `BENCH=1 mocha` over `src/**/__tests__`, which holds only unit tests (runtime type resolution, style selectors); `BENCH` is read only by commented-out code in `packages/language-server/src/__tests__/index.test.ts`. So a change to `marko.internal.d.ts`, whose types run on every tag, has no way to be measured, and the root `AGENTS.md` lists this script as the package's bench. Add a bench that runs `tsc --runExternalCode --extendedDiagnostics` (TypeScript 7, the `typescript-7` alias) over the `packages/language-server/src/__tests__/fixtures` project, which names the content mapper, and reports its instantiation and type counts and check time, or drop the script and the `AGENTS.md` line.

Check: `pnpm --filter @marko/language-tools run bench` prints passing unit tests and no timing or type counts.
