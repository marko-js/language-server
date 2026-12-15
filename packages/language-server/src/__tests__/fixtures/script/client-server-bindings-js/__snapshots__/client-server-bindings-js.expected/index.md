## Hovers
### Ln 8, Col 3
```marko
   6 | <button onClick() { count += fmt(count).length + db.name.length }>inc</button>
   7 | $ {
>  8 |   fmt;
     |   ^ const fmt: ((n: number) => string) | undefined
   9 | //^?
  10 |   db;
  11 | //^?
```

### Ln 10, Col 3
```marko
   8 |   fmt;
   9 | //^?
> 10 |   db;
     |   ^ const db: {
    name: string;
} | undefined
  11 | //^?
  12 | }
  13 |
```

