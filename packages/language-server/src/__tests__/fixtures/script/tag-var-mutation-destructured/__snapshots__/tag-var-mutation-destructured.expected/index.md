## Diagnostics
### Ln 18, Col 21
```marko
  16 | </button>
  17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
> 18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
     |                     ^^^^^^^^^ `first` comes from array destructuring, which has no [change handler](https://markojs.com/docs/reference/language#shorthand-change-handlers-two-way-binding), so it cannot be assigned to. Destructure it from an object instead, where assigning it calls the object's `firstChange`.
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
  21 | <button onClick() { later = 2 }>${later}</button>
```

### Ln 21, Col 21
```marko
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
> 21 | <button onClick() { later = 2 }>${later}</button>
     |                     ^^^^^^^^^ `later` is declared by a tag below this assignment; a [tag variable](https://markojs.com/docs/reference/language#tag-variables) can only be assigned below its declaration. Move the declaring tag above this code.
  22 | <let/later=1>
  23 |
```

### Ln 17, Col 21
```marko
  15 |   ${total} ${value} ${key} ${size}
  16 | </button>
> 17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
     |                     ^^^^^ Type 'string' is not assignable to type 'number'.
  18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
```

### Ln 17, Col 34
```marko
  15 |   ${total} ${value} ${key} ${size}
  16 | </button>
> 17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
     |                                  ^^^^^ Type 'string' is not assignable to type 'number'.
  18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
```

### Ln 17, Col 47
```marko
  15 |   ${total} ${value} ${key} ${size}
  16 | </button>
> 17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
     |                                               ^^^ Type 'number' is not assignable to type 'string'.
  18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
```

### Ln 17, Col 56
```marko
  15 |   ${total} ${value} ${key} ${size}
  16 | </button>
> 17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
     |                                                        ^^^^ Type 'string' is not assignable to type 'number'.
  18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
```

### Ln 18, Col 21
```marko
  16 | </button>
  17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
> 18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
     |                     ^^^^^ Cannot assign to 'first' because it is a constant.
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
  21 | <button onClick() { later = 2 }>${later}</button>
```

### Ln 18, Col 32
```marko
  16 | </button>
  17 | <button onClick() { total = "a"; value = "a"; key = 1; size = "a" }>wrong</button>
> 18 | <button onClick() { first = 1; rest = {} }>${first} ${rest} no handler</button>
     |                                ^^^^ Cannot assign to 'rest' because it is a constant.
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
  21 | <button onClick() { later = 2 }>${later}</button>
```

### Ln 21, Col 21
```marko
  19 |
  20 | // Marko does not allow assigning a variable above its tag.
> 21 | <button onClick() { later = 2 }>${later}</button>
     |                     ^^^^^ Cannot assign to 'later' because it is a constant.
  22 | <let/later=1>
  23 |
```

