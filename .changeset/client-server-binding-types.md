---
"@marko/language-tools": minor
"@marko/language-server": patch
"@marko/type-check": patch
---

Type a `client` or `server` statement's bindings by where the read runs: as declared where only their side runs it, `undefined` where only the other side does, and possibly `undefined` where either may. The browser alone runs a native tag's event handlers, `<script>`, `<lifecycle>` and `client` statements, the server alone `server` statements, and either the rest of the template and `static` and `export` statements. Calling a binding where it can be missing is a type error, and guards such as `fmt?.(n)` and `if (fmt)` narrow it.
