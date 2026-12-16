---
"@marko/language-tools": minor
"@marko/language-server": patch
"@marko/type-check": patch
---

Type a `client` or `server` statement's bindings as `undefined` in code only the other side runs: a native tag's event handlers, `<script>` and `<lifecycle>` for `server` bindings, and the other side's statements. Code either side may run keeps their declared type.
