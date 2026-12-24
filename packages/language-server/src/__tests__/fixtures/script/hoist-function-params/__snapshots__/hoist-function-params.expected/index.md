## Hovers
### Ln 9, Col 6
```marko
   7 |
   8 | <script>
>  9 |   greet("a");
     |      ^ const greet: (name: string) => number
  10 |   // ^?
  11 |   greet(1);
  12 |   greet.missing;
```

### Ln 13, Col 16
```marko
  11 |   greet(1);
  12 |   greet.missing;
> 13 |   for (const length of size) {
     |                ^ const length: number
  14 |     //         ^?
  15 |     length;
  16 |   }
```

## Diagnostics
### Ln 11, Col 9
```marko
   9 |   greet("a");
  10 |   // ^?
> 11 |   greet(1);
     |         ^ Argument of type 'number' is not assignable to parameter of type 'string'.
  12 |   greet.missing;
  13 |   for (const length of size) {
  14 |     //         ^?
```

### Ln 12, Col 9
```marko
  10 |   // ^?
  11 |   greet(1);
> 12 |   greet.missing;
     |         ^^^^^^^ Property 'missing' does not exist on type '(name: string) => number'.
  13 |   for (const length of size) {
  14 |     //         ^?
  15 |     length;
```

### Ln 18, Col 24
```marko
  16 |   }
  17 |   // Iterating calls it for each, without arguments.
> 18 |   for (const length of greet) length;
     |                        ^^^^^ Type '(name: string) => number' must have a '[Symbol.iterator]()' method that returns an iterator.
  19 | </script>
  20 |
```

