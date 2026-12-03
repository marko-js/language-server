---
"@marko/language-tools": patch
"@marko/language-server": patch
"@marko/type-check": patch
---

Export a template's API again in a Marko 5 app with `@marko/run`, which reads it to type a layout's input: a Tags API layout failed with `@marko/run` before 0.11.19, and one whose `<return>` reads its input failed with `Type 'Input' recursively references itself as a base type`.
