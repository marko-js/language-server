---
"@marko/language-server": patch
---

Read a file from disk again once it is closed with edits that were never saved, instead of keeping the discarded text for the files that import it.
