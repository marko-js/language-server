## Hovers
### Ln 10, Col 11
```marko
   8 | // A template is typed by the declaration beside it: `x.d.marko.ts`, or a
   9 | // legacy `x.d.marko`.
> 10 | <Greeting/greeted name="Ann"/>
     |           ^ const greeted: string
  11 | //        ^?      ^?
  12 | <Greeting name=1/>
  13 | <List/first items=[1, 2]/>
```

### Ln 10, Col 19
```marko
   8 | // A template is typed by the declaration beside it: `x.d.marko.ts`, or a
   9 | // legacy `x.d.marko`.
> 10 | <Greeting/greeted name="Ann"/>
     |                   ^ (property) Input.name: string
  11 | //        ^?      ^?
  12 | <Greeting name=1/>
  13 | <List/first items=[1, 2]/>
```

### Ln 13, Col 7
```marko
  11 | //        ^?      ^?
  12 | <Greeting name=1/>
> 13 | <List/first items=[1, 2]/>
     |       ^ const first: number
  14 | //    ^?
  15 | <Legacy count=1/>
  16 | //      ^?
```

### Ln 15, Col 9
```marko
  13 | <List/first items=[1, 2]/>
  14 | //    ^?
> 15 | <Legacy count=1/>
     |         ^ (property) Input.count: number
  16 | //      ^?
  17 | <div>${greeted.toUpperCase()} ${first.toFixed()}</div>
  18 |
```

### Ln 25, Col 22
```marko
  23 | // A legacy `x.d.marko` stands in for a template wherever it is, a project's
  24 | // own too.
> 25 | <OwnTyped name="Ann" title="Hi"/>
     |                      ^ (property) Input.title?: string | undefined
  26 | //                   ^?
  27 |
  28 | // A project's own template is read from its source, whatever `x.d.marko.ts`
```

## Diagnostics
### Ln 12, Col 11
```marko
  10 | <Greeting/greeted name="Ann"/>
  11 | //        ^?      ^?
> 12 | <Greeting name=1/>
     |           ^^^^ Type 'number' is not assignable to type 'string'.
  13 | <List/first items=[1, 2]/>
  14 | //    ^?
  15 | <Legacy count=1/>
```

### Ln 1, Col 22
```marko
> 1 | import Greeting from "pkg/greeting.marko";
    |                      ^^^^^^^^^^^^^^^^^^^^ Could not find a declaration file for module 'pkg/greeting.marko'. '<fixture>/node_modules/pkg/greeting.marko' implicitly has an 'any' type.
  There are types at '<fixture>/node_modules/pkg/greeting.marko', but this result could not be resolved when respecting package.json "exports". The 'pkg' library may need to update its package.json or typings.
  2 | import Legacy from "pkg/legacy.marko";
  3 | import List from "pkg/list.marko";
  4 | import Panel from "pkg/panel.marko";
```

### Ln 2, Col 20
```marko
  1 | import Greeting from "pkg/greeting.marko";
> 2 | import Legacy from "pkg/legacy.marko";
    |                    ^^^^^^^^^^^^^^^^^^ Could not find a declaration file for module 'pkg/legacy.marko'. '<fixture>/node_modules/pkg/legacy.marko' implicitly has an 'any' type.
  There are types at '<fixture>/node_modules/pkg/legacy.marko', but this result could not be resolved when respecting package.json "exports". The 'pkg' library may need to update its package.json or typings.
  3 | import List from "pkg/list.marko";
  4 | import Panel from "pkg/panel.marko";
  5 | import OwnTyped from "./components/own-typed.marko";
```

### Ln 3, Col 18
```marko
  1 | import Greeting from "pkg/greeting.marko";
  2 | import Legacy from "pkg/legacy.marko";
> 3 | import List from "pkg/list.marko";
    |                  ^^^^^^^^^^^^^^^^ Could not find a declaration file for module 'pkg/list.marko'. '<fixture>/node_modules/pkg/list.marko' implicitly has an 'any' type.
  There are types at '<fixture>/node_modules/pkg/list.marko', but this result could not be resolved when respecting package.json "exports". The 'pkg' library may need to update its package.json or typings.
  4 | import Panel from "pkg/panel.marko";
  5 | import OwnTyped from "./components/own-typed.marko";
  6 | import OwnEmitted from "./components/own-emitted.marko";
```

### Ln 4, Col 19
```marko
  2 | import Legacy from "pkg/legacy.marko";
  3 | import List from "pkg/list.marko";
> 4 | import Panel from "pkg/panel.marko";
    |                   ^^^^^^^^^^^^^^^^^ Could not find a declaration file for module 'pkg/panel.marko'. '<fixture>/node_modules/pkg/panel.marko' implicitly has an 'any' type.
  There are types at '<fixture>/node_modules/pkg/panel.marko', but this result could not be resolved when respecting package.json "exports". The 'pkg' library may need to update its package.json or typings.
  5 | import OwnTyped from "./components/own-typed.marko";
  6 | import OwnEmitted from "./components/own-emitted.marko";
  7 |
```

