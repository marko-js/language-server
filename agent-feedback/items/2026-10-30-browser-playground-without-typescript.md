---
type: dx
impact: med
effort: high
site: packages/language-server/src/browser.ts
---

# Bring TypeScript features back to the in-browser playground

`@marko/language-server/browser` (used by the markojs.com playground) exported a script plugin that ran TypeScript 6's language service in a Web Worker. TypeScript features now come from TypeScript 7 reading templates through a content mapper process, and 7.1 has no in-process mapper hook and no browser build, so the browser entry only offers Marko, CSS and HTML features. TypeScript has since merged a wasm (wasip1) build; once its API can host a mapper in process (or the playground can supply transformed text through a virtual file system), the playground can call `transform` from `@marko/language-tools` directly.

Check: `packages/language-server/src/browser.ts` exports no TypeScript plugin, and `typescript/sync` has no way to register a content mapper callback.
