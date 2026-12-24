---
type: bug
impact: low
effort: med
site: packages/language-server/src/index.ts › projectFileReg
---

# See an edit to a referenced or extended config not named `tsconfig.*.json`

A config that another's `references` or `extends` leads to can have any name, but `WATCHED_FILES_GLOBS`, the VS Code client's `fileEvents` and `projectFileReg` only match `tsconfig.json`, `tsconfig.*.json` and `jsconfig.json`. An edit to `config/app.json` or `config/base.json` is not reported, so the projects that use it keep its old options until another change clears the caches. Watching `**/*.json` would report it, but also has every other JSON file's changes validate the open templates again; registering a watcher for each config that is read would not.

Check: open a template with a type error whose `tsconfig.json` references `./config/app.json`, then set `"noCheck": true` in `config/app.json`. The error stays until a file is added or a `tsconfig` changes. The same goes for a config it extends.
