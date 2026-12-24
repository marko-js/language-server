## Hovers
### Ln 5, Col 12
```marko
  3 | }
  4 |
> 5 | <p>Hello ${input.nmae}</p>
    |            ^ (parameter) input: Input
  6 | //         ^?
  7 |
```

## Diagnostics
### Ln 5, Col 18
```marko
  3 | }
  4 |
> 5 | <p>Hello ${input.nmae}</p>
    |                  ^^^^ Property 'nmae' does not exist on type 'Input'.
  6 | //         ^?
  7 |
```

