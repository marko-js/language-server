## Hovers
### Ln 16, Col 3
```marko
  14 | <p>${label} ${fmt(count)} ${db.name} ${format(count)} ${lib.store.name}</p>
  15 | $ {
> 16 |   db;
     |   ^ const db: {
    name: string;
}
  17 | //^?
  18 | }
  19 | <p data-x=db.name ...{ fmt }/>
```

### Ln 28, Col 3
```marko
  26 | <script>
  27 |   console.log(fmt(count), format(count), db.name, lib.store.name);
> 28 |   db;
     |   ^ const db: undefined
  29 | //^?
  30 | </script>
  31 | <const/local2=(fmt: (n: number) => string) => fmt(1)/>
```

## Diagnostics
### Ln 6, Col 39
```marko
  4 | server import * as lib from "./lib";
  5 | static const label = fmt(1) + db.name;
> 6 | client console.log(fmt(2), format(2), db.name, lib.store.name);
    |                                       ^^ 'db' is possibly 'undefined'.
  7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
  8 | server function query() { const fmt = 4; return fmt + db.name.length }
  9 | server const page = () => fmt?.(5);
```

### Ln 6, Col 48
```marko
  4 | server import * as lib from "./lib";
  5 | static const label = fmt(1) + db.name;
> 6 | client console.log(fmt(2), format(2), db.name, lib.store.name);
    |                                                ^^^ 'lib' is possibly 'undefined'.
  7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
  8 | server function query() { const fmt = 4; return fmt + db.name.length }
  9 | server const page = () => fmt?.(5);
```

### Ln 7, Col 20
```marko
   5 | static const label = fmt(1) + db.name;
   6 | client console.log(fmt(2), format(2), db.name, lib.store.name);
>  7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
     |                    ^^^ Cannot invoke an object which is possibly 'undefined'.
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
   9 | server const page = () => fmt?.(5);
  10 | client const shared = { db, fmt };
```

### Ln 7, Col 28
```marko
   5 | static const label = fmt(1) + db.name;
   6 | client console.log(fmt(2), format(2), db.name, lib.store.name);
>  7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
     |                            ^^^^^^ Cannot invoke an object which is possibly 'undefined'.
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
   9 | server const page = () => fmt?.(5);
  10 | client const shared = { db, fmt };
```

### Ln 8, Col 17
```marko
   6 | client console.log(fmt(2), format(2), db.name, lib.store.name);
   7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
>  8 | server function query() { const fmt = 4; return fmt + db.name.length }
     |                 ^^^^^ 'query' is declared but its value is never read.
   9 | server const page = () => fmt?.(5);
  10 | client const shared = { db, fmt };
  11 | export const exported = format(5) + lib.store.name;
```

### Ln 9, Col 14
```marko
   7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
>  9 | server const page = () => fmt?.(5);
     |              ^^^^ 'page' is declared but its value is never read.
  10 | client const shared = { db, fmt };
  11 | export const exported = format(5) + lib.store.name;
  12 |
```

### Ln 9, Col 27
```marko
   7 | server console.log(fmt(3), format(3), db.name, lib.store.name);
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
>  9 | server const page = () => fmt?.(5);
     |                           ^^^ This expression is not callable.
  Type 'never' has no call signatures.
  10 | client const shared = { db, fmt };
  11 | export const exported = format(5) + lib.store.name;
  12 |
```

### Ln 10, Col 14
```marko
   8 | server function query() { const fmt = 4; return fmt + db.name.length }
   9 | server const page = () => fmt?.(5);
> 10 | client const shared = { db, fmt };
     |              ^^^^^^ 'shared' is declared but its value is never read.
  11 | export const exported = format(5) + lib.store.name;
  12 |
  13 | <let/count=0>
```

### Ln 20, Col 50
```marko
  18 | }
  19 | <p data-x=db.name ...{ fmt }/>
> 20 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
     |                                                  ^^ 'db' is possibly 'undefined'.
  21 | <button onDblClick=() => console.log(db?.name)>log</button>
  22 | <button onMouseOver() { const db = count; count = db + 1 }>over</button>
  23 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length + db.name.length }/>
```

### Ln 21, Col 42
```marko
  19 | <p data-x=db.name ...{ fmt }/>
  20 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
> 21 | <button onDblClick=() => console.log(db?.name)>log</button>
     |                                          ^^^^ Property 'name' does not exist on type 'never'.
  22 | <button onMouseOver() { const db = count; count = db + 1 }>over</button>
  23 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length + db.name.length }/>
  24 | <wrap format(n: number) { return fmt(n) + db.name } render=() => db.name onSelect() { fmt(1) }/>
```

### Ln 25, Col 54
```marko
  23 | <input value=String(count) valueChange(v) { count = fmt(Number(v)).length + db.name.length }/>
  24 | <wrap format(n: number) { return fmt(n) + db.name } render=() => db.name onSelect() { fmt(1) }/>
> 25 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
     |                                                      ^^^^ Property 'name' does not exist on type 'never'.
  26 | <script>
  27 |   console.log(fmt(count), format(count), db.name, lib.store.name);
  28 |   db;
```

### Ln 27, Col 42
```marko
  25 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  26 | <script>
> 27 |   console.log(fmt(count), format(count), db.name, lib.store.name);
     |                                          ^^ 'db' is possibly 'undefined'.
  28 |   db;
  29 | //^?
  30 | </script>
```

### Ln 27, Col 51
```marko
  25 | <lifecycle onMount() { fmt(count) } this={ name: db?.name }/>
  26 | <script>
> 27 |   console.log(fmt(count), format(count), db.name, lib.store.name);
     |                                                   ^^^ 'lib' is possibly 'undefined'.
  28 |   db;
  29 | //^?
  30 | </script>
```

