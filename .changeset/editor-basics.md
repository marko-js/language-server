---
"@marko/language-server": minor
---

Tags are completed right after a `<`. A document's outline is nested, and names a tag by its tag variable (`count` for `<let/count=0>`). Accessibility problems have the rule as their `code`, with a link to its documentation, and `axe-core` as their `source` (it was `axe-core(rule)`). A request for a document that is neither open nor on disk (eg one deleted since) is answered with `null` or an empty list, not an error.
