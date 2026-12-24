## Hovers
### Ln 6, Col 6
```marko
  4 | }
  5 |
> 6 | <p>${greeting} ${input.nmae}</p>
    |      ^ (alias) const greeting: "Hello"
import greeting
  7 | //   ^?
  8 |
```

## Diagnostics
### Ln 6, Col 24
```marko
  4 | }
  5 |
> 6 | <p>${greeting} ${input.nmae}</p>
    |                        ^^^^ Property 'nmae' does not exist on type 'Input'.
  7 | //   ^?
  8 |
```

