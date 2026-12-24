## Diagnostics
### Ln 3, Col 14
```marko
  1 | static const count = 1;
  2 |
> 3 | <div>${count count}</div>
    |              ^ Expected a single expression, but found `c` after it.
  4 |
```

### Ln 3, Col 14
```marko
  1 | static const count = 1;
  2 |
> 3 | <div>${count count}</div>
    |              ^^^^^ ',' expected.
  4 |
```

