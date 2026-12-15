## Hovers
### Ln 23, Col 3
```marko
  21 | <p>${format(count)} ${lib.store.name}</p>
  22 | $ {
> 23 |   fmt;
     |   ^ const fmt: ((n: number) => string) | undefined
  24 | //^?
  25 | }
  26 | <if=fmt>
```

### Ln 38, Col 3
```marko
  36 | <script>
  37 |   console.log(fmt(count), db.name);
> 38 |   db;
     |   ^ const db: undefined
  39 | //^?
  40 | </script>
  41 | <const/local2=(fmt: (n: number) => string) => fmt(1)/>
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
  9 | server const page = () => fmt?.(5);
```

### Ln 7, Col 20
```marko
   5 | static const label = fmt(1);
   6 | client console.log(fmt(2), db.name);
>  7 | server console.log(fmt(3), db.name);
     |                    ^^^ Cannot invoke an object which is possibly 'undefined'.
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
   9 | server const page = () => fmt?.(5);
  10 | static const mode = fmt ? "a" : "b";
```

### Ln 9, Col 27
```marko
   7 | server console.log(fmt(3), db.name);
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
>  9 | server const page = () => fmt?.(5);
     |                           ^^^ This expression is not callable.
  Type 'never' has no call signatures.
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
  20 | <p>${fmt?.(count)} ${fmt && fmt(count)} ${typeof fmt} ${db?.name}</p>
  21 | <p>${format(count)} ${lib.store.name}</p>
  22 | $ {
```

### Ln 19, Col 29
```marko
  17 |
  18 | <let/count=0>
> 19 | <p>${label} ${fmt(count)} ${db.name}</p>
     |                             ^^ 'db' is possibly 'undefined'.
  20 | <p>${fmt?.(count)} ${fmt && fmt(count)} ${typeof fmt} ${db?.name}</p>
  21 | <p>${format(count)} ${lib.store.name}</p>
  22 | $ {
```

### Ln 21, Col 6
```marko
  19 | <p>${label} ${fmt(count)} ${db.name}</p>
  20 | <p>${fmt?.(count)} ${fmt && fmt(count)} ${typeof fmt} ${db?.name}</p>
> 21 | <p>${format(count)} ${lib.store.name}</p>
     |      ^^^^^^ Cannot invoke an object which is possibly 'undefined'.
  22 | $ {
  23 |   fmt;
  24 | //^?
```

### Ln 21, Col 23
```marko
  19 | <p>${label} ${fmt(count)} ${db.name}</p>
  20 | <p>${fmt?.(count)} ${fmt && fmt(count)} ${typeof fmt} ${db?.name}</p>
> 21 | <p>${format(count)} ${lib.store.name}</p>
     |                       ^^^ 'lib' is possibly 'undefined'.
  22 | $ {
  23 |   fmt;
  24 | //^?
```

### Ln 29, Col 11
```marko
  27 |   ${fmt(count)}
  28 | </if>
> 29 | <p data-x=fmt(count) ...{ fmt }/>
     |           ^^^ Cannot invoke an object which is possibly 'undefined'.
  30 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
  31 | <button onDblClick=() => console.log(fmt(count))>log</button>
  32 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
```

### Ln 30, Col 50
```marko
  28 | </if>
  29 | <p data-x=fmt(count) ...{ fmt }/>
> 30 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
     |                                                  ^^ 'db' is possibly 'undefined'.
  31 | <button onDblClick=() => console.log(fmt(count))>log</button>
  32 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
  33 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length }/>
```

### Ln 33, Col 53
```marko
  31 | <button onDblClick=() => console.log(fmt(count))>log</button>
  32 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
> 33 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length }/>
     |                                                     ^^^ Cannot invoke an object which is possibly 'undefined'.
  34 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) }/>
  35 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  36 | <script>
```

### Ln 34, Col 34
```marko
  32 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
  33 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length }/>
> 34 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) }/>
     |                                  ^^^ Cannot invoke an object which is possibly 'undefined'.
  35 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  36 | <script>
  37 |   console.log(fmt(count), db.name);
```

### Ln 34, Col 56
```marko
  32 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
  33 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length }/>
> 34 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) }/>
     |                                                        ^^ 'db' is possibly 'undefined'.
  35 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  36 | <script>
  37 |   console.log(fmt(count), db.name);
```

### Ln 34, Col 77
```marko
  32 | <button onMouseOver() { const fmt = count; count = fmt + 1 }>over</button>
  33 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length }/>
> 34 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) }/>
     |                                                                             ^^^ Cannot invoke an object which is possibly 'undefined'.
  35 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  36 | <script>
  37 |   console.log(fmt(count), db.name);
```

### Ln 35, Col 54
```marko
  33 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length }/>
  34 | <wrap format(n: number) { return fmt(n) } render=() => db.name onSelect() { fmt(1) }/>
> 35 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
     |                                                      ^^^^ Property 'name' does not exist on type 'never'.
  36 | <script>
  37 |   console.log(fmt(count), db.name);
  38 |   db;
```

### Ln 37, Col 27
```marko
  35 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  36 | <script>
> 37 |   console.log(fmt(count), db.name);
     |                           ^^ 'db' is possibly 'undefined'.
  38 |   db;
  39 | //^?
  40 | </script>
```

