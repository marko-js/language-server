## Diagnostics
### Ln 1, Col 15
```marko
> 1 | <${custom}|a, %b|>
    |               ^ Unexpected token
  2 |   Hi
  3 | </>
  4 |
```

### Ln 1, Col 15
```marko
> 1 | <${custom}|a, %b|>
    |               ^ Expression expected.
  2 |   Hi
  3 | </>
  4 |
```

### Ln 1, Col 4
```marko
> 1 | <${custom}|a, %b|>
    |    ^^^^^^ Cannot find name 'custom'.
  2 |   Hi
  3 | </>
  4 |
```

### Ln 1, Col 12
```marko
> 1 | <${custom}|a, %b|>
    |            ^ Cannot find name 'a'.
  2 |   Hi
  3 | </>
  4 |
```

### Ln 1, Col 12
```marko
> 1 | <${custom}|a, %b|>
    |            ^ Left side of comma operator is unused and has no side effects.
  2 |   Hi
  3 | </>
  4 |
```

### Ln 1, Col 16
```marko
> 1 | <${custom}|a, %b|>
    |                ^ Cannot find name 'b'.
  2 |   Hi
  3 | </>
  4 |
```

### Ln 1, Col 1
```marko
> 1 | <${custom}|a, %b|>
    | ^ Virtual code produced by the content mapper '@marko/language-tools' has problems with no corresponding location in this file.
  - ')' expected.
  - Property assignment expected.
  - ':' expected.
  - ',' expected.
  - Expression expected.
  - Declaration or statement expected.
  - Declaration or statement expected.
  - ';' expected.
  - Expected 1 arguments, but got 2.
  - No value exists in scope for the shorthand property 'component'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property 'state'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property 'out'. Either declare one or provide an initializer.
  - Cannot find name 'input'. Did you mean 'oninput'?
  - No value exists in scope for the shorthand property '$global'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property '$signal'. Either declare one or provide an initializer.
  2 |   Hi
  3 | </>
  4 |
```

