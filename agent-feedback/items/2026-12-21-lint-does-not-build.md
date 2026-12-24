---
type: dx
impact: low
effort: low
site: AGENTS.md › Lint and format
---

# Correct the claim that `lint` and `format` build first

`AGENTS.md` says `pnpm run lint` and `pnpm run format` run the build first, and `agent-feedback/README.md` lists lint as "build, then eslint, prettier check". The scripts in `package.json` only run eslint and prettier, so whoever relies on lint to refresh `dist/` then tests a stale server. Correct both documents, or add the build to the scripts.

Check: `grep -E '"(lint|format)"' package.json` shows no build, and `pnpm run lint` leaves the modified time of `packages/language-server/dist/index.js` as it was.
