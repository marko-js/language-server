---
"@marko/language-server": minor
"@marko/language-tools": minor
---

Compiler diagnostics, quick fixes and the compiled output preview now come from `@marko/compiler/core` (`analyze`, `migrate` and `compile`), and tags from the compiler's `Project` lookups. Diagnostics include what analysis finds (eg a tag with no entry point, or a tag variable on a tag that returns nothing), not only what parsing and migrating do. A problem in a template the open one uses is reported at the top of the open one, with a link to where it is. Changes on disk are reported to the compiler by path, so it keeps what they leave unchanged; a lockfile changing (Bun's too, now) still starts over. A project whose compiler is older than these entries gets one diagnostic saying to update `marko` and `@marko/compiler`.

`@marko/language-tools` adds `Project.getCoreCompiler` and `Project.invalidate`.
