## Diagnostics
### Ln 1, Col 13
```marko
> 1 | <div data-x=#2/>
    |             ^ Unexpected digit after hash token.
  2 |
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
```

### Ln 3, Col 17
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |                 ^ Unexpected token
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 4, Col 15
```marko
  2 |
  3 | <div onClick(a, %b) {
> 4 |   console.log(#hello!);
    |               ^ Private names are only allowed in property accesses (`obj.#hello`) or in `in` expressions (`#hello in obj`).
  5 | }/>
  6 |
```

### Ln 1, Col 13
```marko
> 1 | <div data-x=#2/>
    |             ^ Invalid character.
  2 |
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
```

### Ln 1, Col 14
```marko
> 1 | <div data-x=#2/>
    |              ^ ',' expected.
  2 |
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
```

### Ln 1, Col 15
```marko
> 1 | <div data-x=#2/>
    |               ^ ':' expected.
  2 |
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
```

### Ln 3, Col 17
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |                 ^ Parameter declaration expected.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 3, Col 21
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |                     ^ ';' expected.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 5, Col 2
```marko
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
> 5 | }/>
    |  ^ Declaration or statement expected.
  6 |
```

### Ln 1, Col 14
```marko
> 1 | <div data-x=#2/>
    |              ^ Object literal may only specify known properties, and '2' does not exist in type 'HTMLAttributes<HTMLDivElement>'.
  2 |
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
```

### Ln 3, Col 6
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |      ^^^^^^^^^^ The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 3, Col 6
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |      ^^^^^^^^^^^^^ Argument of type 'number' is not assignable to parameter of type 'Div'.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 3, Col 14
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |              ^ 'a' is declared but its value is never read.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 3, Col 14
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |              ^ Parameter 'a' implicitly has an 'any' type.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 3, Col 18
```marko
  1 | <div data-x=#2/>
  2 |
> 3 | <div onClick(a, %b) {
    |                  ^ Cannot find name 'b'.
  4 |   console.log(#hello!);
  5 | }/>
  6 |
```

### Ln 1, Col 1
```marko
> 1 | <div data-x=#2/>
    | ^ Virtual code produced by the content mapper '@marko/language-tools' has problems with no corresponding location in this file.
  - Declaration or statement expected.
  - Declaration or statement expected.
  - ';' expected.
  - No value exists in scope for the shorthand property 'component'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property 'state'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property 'out'. Either declare one or provide an initializer.
  - Cannot find name 'input'. Did you mean 'oninput'?
  - No value exists in scope for the shorthand property '$global'. Either declare one or provide an initializer.
  - No value exists in scope for the shorthand property '$signal'. Either declare one or provide an initializer.
  2 |
  3 | <div onClick(a, %b) {
  4 |   console.log(#hello!);
```

