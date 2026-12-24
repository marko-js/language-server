## Diagnostics
### Ln 2, Col 8
```marko
  1 | // Should be resistant to syntax errors.
> 2 | <let/{ %x } = 1/>
    |        ^ Unexpected token
  3 |
  4 |
```

### Ln 2, Col 6
```marko
  1 | // Should be resistant to syntax errors.
> 2 | <let/{ %x } = 1/>
    |      ^^^^^^ The [`<let>` tag](https://markojs.com/docs/reference/core-tag#let) variable cannot be destructured.
  3 |
  4 |
```

### Ln 2, Col 8
```marko
  1 | // Should be resistant to syntax errors.
> 2 | <let/{ %x } = 1/>
    |        ^ Property destructuring pattern expected.
  3 |
  4 |
```

### Ln 2, Col 12
```marko
  1 | // Should be resistant to syntax errors.
> 2 | <let/{ %x } = 1/>
    |            ^ Declaration or statement expected. This '=' follows a block of statements, so if you intended to write a destructuring assignment, you might need to wrap the whole assignment in parentheses.
  3 |
  4 |
```

### Ln 2, Col 9
```marko
  1 | // Should be resistant to syntax errors.
> 2 | <let/{ %x } = 1/>
    |         ^ Cannot find name 'x'.
  3 |
  4 |
```

### Ln 1, Col 1
```marko
> 1 | // Should be resistant to syntax errors.
    | ^ Virtual code produced by the content mapper '@marko/language-tools' has problems with no corresponding location in this file.
  - ',' expected.
  - ')' expected.
  - Declaration or statement expected.
  - Declaration or statement expected.
  - Cannot find name 'input'. Did you mean 'oninput'?
  - No value exists in scope for the shorthand property '$global'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property '$signal'. Either declare one or provide an initializer.
  2 | <let/{ %x } = 1/>
  3 |
  4 |
```

