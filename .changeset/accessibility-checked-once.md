---
"@marko/language-server": patch
---

A document's accessibility problems are found again only when its text changes. They were looked for in every open document after any edit or change on disk, which took about 8ms a document and held up other requests meanwhile.
