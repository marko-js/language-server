---
"marko-vscode": major
---

TypeScript features in templates come from the TypeScript 7 extension with `js/ts.experimental.useTsgo` enabled. Where it is not installed, Marko offers to install it. Marko registers `.marko` with it, so a project naming the `@marko/language-tools` content mapper in its tsconfig is found when a template opens, and contributes a bundled mapper (with Marko's types) for templates outside such a project. The TypeScript server plugin is removed; a project listing `@marko/ts-plugin` in its tsconfig's `compilerOptions.plugins` should name the content mapper in `contentMappers` instead.

Open VSX stays on version 3 for now, since the TypeScript 7 extension is not published there.
