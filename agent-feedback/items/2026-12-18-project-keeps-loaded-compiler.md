---
type: bug
impact: low
effort: med
site: packages/language-tools/src/util/project.ts › getProjectAPI
---

# Load a project's compiler again after its install changes

`getProjectAPI`, `getCoreCompiler` and `resolveMeta` load a project's compiler entries and its translator with `require`, which keeps each module for the life of the process. `clearCaches` forgets the projects and compilers made from them, but the next ones come from the same modules. An install that replaces a package where it is (as npm does) leaves the language server and the content mapper on the compiler they loaded first until they restart. One that moves a package (as pnpm does) leaves them reading the old folder, where Node still resolves `marko` to, while it exists or not. Loading those modules outside `require`'s cache once a lockfile changes would follow the install.

Check: read `Project.getCompilerProject(dir).constructor`, install another version of `@marko/compiler` in `dir`, and call `Project.clearCaches()`. `Project.getCompilerProject(dir).constructor` is still the class of the first version.
