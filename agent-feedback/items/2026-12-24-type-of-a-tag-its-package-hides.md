---
type: bug
impact: low
effort: med
site: packages/language-tools/src/util/project.ts › getTagFileImport
---

# Name a tag by what its package exports in a published declaration

`export type Widget = typeof import("<fancy-button>")["default"]`, with the tag from a linked package whose `exports` map the template to another name (`"./button": "./dist/tags/fancy-button.marko"`), is emitted as an import of the declaration by its relative path. It resolves in the workspace, and not once both packages are published. The package's `exports` could be searched for a name that finds the template, or the emit reported. Version 3 published `import("<fancy-button>")`, which never resolved.

Check: build both packages, copy their manifests and output into another project's `node_modules`, and type check a use of `Widget` there with `skipLibCheck` off.
