---
"@marko/language-server": patch
"marko-vscode": patch
---

Type check a template whose nearest `tsconfig.json` has `references`. It is now checked in the referenced project that includes it, with that project's options. What it imports by path from another referenced project is read from source, so that project does not need to be built.
