---
"@marko/language-tools": minor
"@marko/language-server": patch
"@marko/type-check": patch
---

Type a `client` statement's bindings as possibly `undefined` where the server runs the read (template content, `static`, `export` and `server` statements), and a `server` statement's where the browser does (event handlers, `<script>`, `<lifecycle>`, `static`, `export` and `client` statements), so calling one where it can be missing is a type error. Guards such as `fmt?.(n)` and `if (fmt)` narrow it.
