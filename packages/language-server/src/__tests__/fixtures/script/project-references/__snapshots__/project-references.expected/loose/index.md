## Hovers
### Ln 7, Col 12
```marko
  5 | <const/greet=(name) => `Hello ${name}`/>
  6 |
> 7 | <p>${greet(input.nmae)}</p>
    |            ^ (parameter) input: Input
  8 | //         ^?
  9 |
```

## Diagnostics
### Ln 5, Col 15
```marko
  3 | }
  4 |
> 5 | <const/greet=(name) => `Hello ${name}`/>
    |               ^^^^ Parameter 'name' implicitly has an 'any' type, but a better type may be inferred from usage.
  6 |
  7 | <p>${greet(input.nmae)}</p>
  8 | //         ^?
```

### Ln 7, Col 18
```marko
  5 | <const/greet=(name) => `Hello ${name}`/>
  6 |
> 7 | <p>${greet(input.nmae)}</p>
    |                  ^^^^ Property 'nmae' does not exist on type 'Input'.
  8 | //         ^?
  9 |
```

