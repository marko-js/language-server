## Hovers
### Ln 25, Col 3
```marko
  23 | <button onClick() { format(count) + lib.store.name }>imports</button>
  24 | $ {
> 25 |   fmt;
     |   ^ const fmt: ((n: number) => string) | undefined
  26 | //^?
  27 | }
  28 | <if=fmt>
```

### Ln 39, Col 3
```marko
  37 | <script>
  38 |   console.log(fmt(count), db.name);
> 39 |   db;
     |   ^ const db: {
    name: string;
} | undefined
  40 | //^?
  41 | </script>
  42 | <const/local=(fmt: (n: number) => string) => fmt(1)/>
```

## Diagnostics
### Ln 5, Col 22
```marko
  3 | client import { format } from "./lib";
  4 | server import * as lib from "./lib";
> 5 | static const label = fmt(1);
    |                      ^^^ Cannot invoke an object which is possibly 'undefined'.
  6 | client console.log(fmt(2), db.name);
  7 | server console.log(fmt(3), db.name);
  8 | server function query() { const fmt = 4; return fmt + db.name.length }
```

### Ln 5, Col 22
```marko
  3 | client import { format } from "./lib";
  4 | server import * as lib from "./lib";
> 5 | static const label = fmt(1);
    |                      ^^^ 'fmt' is possibly 'undefined'.
  6 | client console.log(fmt(2), db.name);
  7 | server console.log(fmt(3), db.name);
  8 | server function query() { const fmt = 4; return fmt + db.name.length }
```

### Ln 6, Col 28
```marko
  4 | server import * as lib from "./lib";
  5 | static const label = fmt(1);
> 6 | client console.log(fmt(2), db.name);
    |                            ^^ 'db' is possibly 'undefined'.
  7 | server console.log(fmt(3), db.name);
  8 | server function query() { const fmt = 4; return fmt + db.name.length }
  9 | server const page = () => fmt?.(5) ?? fmt(6);
```

### Ln 7, Col 20
```marko
   5 | static const label = fmt(1);
   6 | client console.log(fmt(2), db.name);
>  7 | server console.log(fmt(3), db.name);
     |                    ^^^ Cannot invoke an object which is possibly 'undefined'.
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
   9 | server const page = () => fmt?.(5) ?? fmt(6);
  10 | static const mode = fmt ? "a" : "b";
```

### Ln 9, Col 39
```marko
   7 | server console.log(fmt(3), db.name);
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
>  9 | server const page = () => fmt?.(5) ?? fmt(6);
     |                                       ^^^ Cannot invoke an object which is possibly 'undefined'.
  10 | static const mode = fmt ? "a" : "b";
  11 | export const shared = { fmt };
  12 | export class Store { value = format(1); read() { return lib.store.name } }
```

### Ln 12, Col 30
```marko
  10 | static const mode = fmt ? "a" : "b";
  11 | export const shared = { fmt };
> 12 | export class Store { value = format(1); read() { return lib.store.name } }
     |                              ^^^^^^ Cannot invoke an object which is possibly 'undefined'.
  13 | static type Formatter = typeof fmt;
  14 | export interface Options { fmt: Formatter; mode: typeof mode }
  15 | client const local = format(3) + fmt(4);
```

### Ln 12, Col 30
```marko
  10 | static const mode = fmt ? "a" : "b";
  11 | export const shared = { fmt };
> 12 | export class Store { value = format(1); read() { return lib.store.name } }
     |                              ^^^^^^ 'format' is possibly 'undefined'.
  13 | static type Formatter = typeof fmt;
  14 | export interface Options { fmt: Formatter; mode: typeof mode }
  15 | client const local = format(3) + fmt(4);
```

### Ln 12, Col 57
```marko
  10 | static const mode = fmt ? "a" : "b";
  11 | export const shared = { fmt };
> 12 | export class Store { value = format(1); read() { return lib.store.name } }
     |                                                         ^^^ 'lib' is possibly 'undefined'.
  13 | static type Formatter = typeof fmt;
  14 | export interface Options { fmt: Formatter; mode: typeof mode }
  15 | client const local = format(3) + fmt(4);
```

### Ln 16, Col 25
```marko
  14 | export interface Options { fmt: Formatter; mode: typeof mode }
  15 | client const local = format(3) + fmt(4);
> 16 | export const exported = format(5);
     |                         ^^^^^^ Cannot invoke an object which is possibly 'undefined'.
  17 |
  18 | <let/count=0>
  19 | <p>${label} ${fmt(count)} ${db.name}</p>
```

### Ln 16, Col 25
```marko
  14 | export interface Options { fmt: Formatter; mode: typeof mode }
  15 | client const local = format(3) + fmt(4);
> 16 | export const exported = format(5);
     |                         ^^^^^^ 'format' is possibly 'undefined'.
  17 |
  18 | <let/count=0>
  19 | <p>${label} ${fmt(count)} ${db.name}</p>
```

### Ln 19, Col 15
```marko
  17 |
  18 | <let/count=0>
> 19 | <p>${label} ${fmt(count)} ${db.name}</p>
     |               ^^^ Cannot invoke an object which is possibly 'undefined'.
  20 | <p>${fmt?.(count)} ${fmt && fmt(count)} ${typeof fmt}</p>
  21 | <p>${count ? db?.name : ""}</p>
  22 | <p>${format(count)} ${lib.store.name}</p>
```

### Ln 22, Col 6
```marko
  20 | <p>${fmt?.(count)} ${fmt && fmt(count)} ${typeof fmt}</p>
  21 | <p>${count ? db?.name : ""}</p>
> 22 | <p>${format(count)} ${lib.store.name}</p>
     |      ^^^^^^ Cannot invoke an object which is possibly 'undefined'.
  23 | <button onClick() { format(count) + lib.store.name }>imports</button>
  24 | $ {
  25 |   fmt;
```

### Ln 23, Col 37
```marko
  21 | <p>${count ? db?.name : ""}</p>
  22 | <p>${format(count)} ${lib.store.name}</p>
> 23 | <button onClick() { format(count) + lib.store.name }>imports</button>
     |                                     ^^^ 'lib' is possibly 'undefined'.
  24 | $ {
  25 |   fmt;
  26 | //^?
```

### Ln 31, Col 11
```marko
  29 |   ${fmt(count)}
  30 | </if>
> 31 | <p data-x=fmt(count) ...{ fmt }/>
     |           ^^^ Cannot invoke an object which is possibly 'undefined'.
  32 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
  33 | <button onDblClick=() => console.log(fmt(count))>log</button>
  34 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
```

### Ln 32, Col 50
```marko
  30 | </if>
  31 | <p data-x=fmt(count) ...{ fmt }/>
> 32 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
     |                                                  ^^ 'db' is possibly 'undefined'.
  33 | <button onDblClick=() => console.log(fmt(count))>log</button>
  34 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
  35 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) + db.name }/>
```

### Ln 35, Col 34
```marko
  33 | <button onDblClick=() => console.log(fmt(count))>log</button>
  34 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
> 35 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) + db.name }/>
     |                                  ^^^ Cannot invoke an object which is possibly 'undefined'.
  36 | <lifecycle onMount() { fmt(count) }/>
  37 | <script>
  38 |   console.log(fmt(count), db.name);
```

### Ln 35, Col 86
```marko
  33 | <button onDblClick=() => console.log(fmt(count))>log</button>
  34 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
> 35 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) + db.name }/>
     |                                                                                      ^^ 'db' is possibly 'undefined'.
  36 | <lifecycle onMount() { fmt(count) }/>
  37 | <script>
  38 |   console.log(fmt(count), db.name);
```

### Ln 38, Col 27
```marko
  36 | <lifecycle onMount() { fmt(count) }/>
  37 | <script>
> 38 |   console.log(fmt(count), db.name);
     |                           ^^ 'db' is possibly 'undefined'.
  39 |   db;
  40 | //^?
  41 | </script>
```

