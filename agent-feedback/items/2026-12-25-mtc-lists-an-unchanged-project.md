---
type: perf
impact: low
effort: med
site: packages/type-check/src/run.ts › readProjects
---

# Skip listing a project's templates when nothing changed

`mtc` opens every project through TypeScript's `sync` API to list the templates it reads before it runs `tsc --build`, even when the build then has nothing to do. On evo-web's `evo-marko` (1,527 templates) an unchanged build takes 0.9s and 280MB, of which `tsc --build` is 0.24s and 58MB; the TypeScript 6 `mtc` took 0.4s and 97MB. Most of the rest is `createSnapshot` (0.45s), then about 0.1s of `realpathSync.native` in `realPath`, called for each template and again for its output. Keeping the listing beside the build info, keyed by what decides it (the config, the files it names and the mapper's identity), would let an unchanged build skip it; resolving each directory once would cut the second part.

Check: run `mtc` twice in a project with over 1,000 templates, and compare the second run with `tsc --build --runExternalCode` alone.
