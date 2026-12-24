## Diagnostics
### Ln 1, Col 10
```marko
> 1 | <div>${a b}</div>
    |          ^ Expected a single expression, but found `b` after it.
  2 |
```

### Ln 1, Col 10
```marko
> 1 | <div>${a b}</div>
    |          ^ ',' expected.
  2 |
```

### Ln 1, Col 8
```marko
> 1 | <div>${a b}</div>
    |        ^ Cannot find name 'a'.
  2 |
```

### Ln 1, Col 10
```marko
> 1 | <div>${a b}</div>
    |          ^ Cannot find name 'b'.
  2 |
```

