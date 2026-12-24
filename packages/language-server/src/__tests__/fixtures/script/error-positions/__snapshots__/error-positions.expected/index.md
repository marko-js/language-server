## Diagnostics
### Ln 2, Col 4
```marko
  1 | import B from "./card.marko"
> 2 | <B n="x"/>
    |    ^ Type 'string' is not assignable to type 'number'.
  3 | <p>one</p>
  4 | <div ...5/>
  5 | <for|i| of=5>${i}</for>
```

### Ln 4, Col 9
```marko
  2 | <B n="x"/>
  3 | <p>one</p>
> 4 | <div ...5/>
    |         ^ Spread types may only be created from object types.
  5 | <for|i| of=5>${i}</for>
  6 | <for|i| until={}>${i}</for>
  7 | <for|i|>${i}</for>
```

### Ln 5, Col 9
```marko
  3 | <p>one</p>
  4 | <div ...5/>
> 5 | <for|i| of=5>${i}</for>
    |         ^^ Type 'number' is not assignable to type 'number & Iterable<unknown>'.
  Type 'number' is not assignable to type 'Iterable<unknown>'.
  6 | <for|i| until={}>${i}</for>
  7 | <for|i|>${i}</for>
  8 |
```

### Ln 6, Col 9
```marko
  4 | <div ...5/>
  5 | <for|i| of=5>${i}</for>
> 6 | <for|i| until={}>${i}</for>
    |         ^^^^^ Type '{}' is not assignable to type 'number'.
  7 | <for|i|>${i}</for>
  8 |
```

### Ln 7, Col 2
```marko
  5 | <for|i| of=5>${i}</for>
  6 | <for|i| until={}>${i}</for>
> 7 | <for|i|>${i}</for>
    |  ^^^ Argument of type '{}' is not assignable to parameter of type '({ to: number; from?: number | undefined; step?: number | undefined; } | { until: number; from?: number | undefined; step?: number | undefined; } | { in: any; } | { of: any; }) & { by?: string | ... | undefined; }'.
  8 |
```

