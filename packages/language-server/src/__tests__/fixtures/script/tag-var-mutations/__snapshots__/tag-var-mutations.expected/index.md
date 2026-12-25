## Diagnostics
### Ln 3, Col 6
```marko
  1 | <let/x=1/>
  2 |
> 3 | <div data-function() {
    |      ^^^^^^^^^^^^^^^^^
> 4 |   x++;
    | ^^^^^^
> 5 | }/>
    | ^^ The `data-function` attribute cannot be a function.
  6 |
  7 | <div data-function(y = x++) {
  8 |   y;
```

### Ln 7, Col 6
```marko
   5 | }/>
   6 |
>  7 | <div data-function(y = x++) {
     |      ^^^^^^^^^^^^^^^^^^^^^^^^
>  8 |   y;
     | ^^^^
>  9 | }/>
     | ^^ The `data-function` attribute cannot be a function.
  10 |
  11 | <div data-function=() => {
  12 |   x++;
```

### Ln 11, Col 6
```marko
   9 | }/>
  10 |
> 11 | <div data-function=() => {
     |      ^^^^^^^^^^^^^^^^^^^^^
> 12 |   x++;
     | ^^^^^^
> 13 | }/>
     | ^^ The `data-function` attribute cannot be a function.
  14 |
  15 | <div data-function=(y = x++) => {
  16 |   y;
```

### Ln 15, Col 6
```marko
  13 | }/>
  14 |
> 15 | <div data-function=(y = x++) => {
     |      ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
> 16 |   y;
     | ^^^^
> 17 | }/>
     | ^^ The `data-function` attribute cannot be a function.
  18 |
  19 | <div data-function=function () {
  20 |   x++;
```

### Ln 19, Col 6
```marko
  17 | }/>
  18 |
> 19 | <div data-function=function () {
     |      ^^^^^^^^^^^^^^^^^^^^^^^^^^^
> 20 |   x++;
     | ^^^^^^
> 21 | }/>
     | ^^ The `data-function` attribute cannot be a function.
  22 |
  23 | <div data-function=function (y = x++) {
  24 |   y;
```

### Ln 23, Col 6
```marko
  21 | }/>
  22 |
> 23 | <div data-function=function (y = x++) {
     |      ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
> 24 |   y;
     | ^^^^
> 25 | }/>
     | ^^ The `data-function` attribute cannot be a function.
  26 |
  27 | <div data-function() {
  28 |   function testA() {
```

### Ln 27, Col 6
```marko
  25 | }/>
  26 |
> 27 | <div data-function() {
     |      ^^^^^^^^^^^^^^^^^
> 28 |   function testA() {
     | ^^^^^^^^^^^^^^^^^^^^
> 29 |     x++;
     | ^^^^^^^^^^^^^^^^^^^^
> 30 |   }
     | ^^^^^^^^^^^^^^^^^^^^
> 31 |
     | ^^^^^^^^^^^^^^^^^^^^
> 32 |   function testB(y = x++) {
     | ^^^^^^^^^^^^^^^^^^^^
> 33 |     y;
     | ^^^^^^^^^^^^^^^^^^^^
> 34 |   }
     | ^^^^^^^^^^^^^^^^^^^^
> 35 |
     | ^^^^^^^^^^^^^^^^^^^^
> 36 |   class TestC {
     | ^^^^^^^^^^^^^^^^^^^^
> 37 |     constructor() {
     | ^^^^^^^^^^^^^^^^^^^^
> 38 |       this.#privateMethodA;
     | ^^^^^^^^^^^^^^^^^^^^
> 39 |       this.#privateMethodB;
     | ^^^^^^^^^^^^^^^^^^^^
> 40 |     }
     | ^^^^^^^^^^^^^^^^^^^^
> 41 |     methodA() {
     | ^^^^^^^^^^^^^^^^^^^^
> 42 |       x++;
     | ^^^^^^^^^^^^^^^^^^^^
> 43 |     }
     | ^^^^^^^^^^^^^^^^^^^^
> 44 |     methodB(y = x++) {
     | ^^^^^^^^^^^^^^^^^^^^
> 45 |       y;
     | ^^^^^^^^^^^^^^^^^^^^
> 46 |     }
     | ^^^^^^^^^^^^^^^^^^^^
> 47 |     #privateMethodA() {
     | ^^^^^^^^^^^^^^^^^^^^
> 48 |       x++;
     | ^^^^^^^^^^^^^^^^^^^^
> 49 |     }
     | ^^^^^^^^^^^^^^^^^^^^
> 50 |     #privateMethodB(y = x++) {
     | ^^^^^^^^^^^^^^^^^^^^
> 51 |       y;
     | ^^^^^^^^^^^^^^^^^^^^
> 52 |     }
     | ^^^^^^^^^^^^^^^^^^^^
> 53 |   }
     | ^^^^^^^^^^^^^^^^^^^^
> 54 |
     | ^^^^^^^^^^^^^^^^^^^^
> 55 |   testA;
     | ^^^^^^^^^^^^^^^^^^^^
> 56 |   testB;
     | ^^^^^^^^^^^^^^^^^^^^
> 57 |   TestC;
     | ^^^^^^^^^^^^^^^^^^^^
> 58 | }/>
     | ^^ The `data-function` attribute cannot be a function.
  59 |
```

### Ln 3, Col 6
```marko
  1 | <let/x=1/>
  2 |
> 3 | <div data-function() {
    |      ^^^^^^^^^^^^^ Type '() => void' is not assignable to type 'true | AttrStringOrNumber'.
  4 |   x++;
  5 | }/>
  6 |
```

### Ln 7, Col 6
```marko
   5 | }/>
   6 |
>  7 | <div data-function(y = x++) {
     |      ^^^^^^^^^^^^^ Type '(y?: number) => void' is not assignable to type 'true | AttrStringOrNumber'.
   8 |   y;
   9 | }/>
  10 |
```

### Ln 11, Col 6
```marko
   9 | }/>
  10 |
> 11 | <div data-function=() => {
     |      ^^^^^^^^^^^^^ Type '() => void' is not assignable to type 'true | AttrStringOrNumber'.
  12 |   x++;
  13 | }/>
  14 |
```

### Ln 15, Col 6
```marko
  13 | }/>
  14 |
> 15 | <div data-function=(y = x++) => {
     |      ^^^^^^^^^^^^^ Type '(y?: number) => void' is not assignable to type 'true | AttrStringOrNumber'.
  16 |   y;
  17 | }/>
  18 |
```

### Ln 19, Col 6
```marko
  17 | }/>
  18 |
> 19 | <div data-function=function () {
     |      ^^^^^^^^^^^^^ Type '() => void' is not assignable to type 'true | AttrStringOrNumber'.
  20 |   x++;
  21 | }/>
  22 |
```

### Ln 23, Col 6
```marko
  21 | }/>
  22 |
> 23 | <div data-function=function (y = x++) {
     |      ^^^^^^^^^^^^^ Type '(y?: number) => void' is not assignable to type 'true | AttrStringOrNumber'.
  24 |   y;
  25 | }/>
  26 |
```

### Ln 27, Col 6
```marko
  25 | }/>
  26 |
> 27 | <div data-function() {
     |      ^^^^^^^^^^^^^ Type '() => void' is not assignable to type 'true | AttrStringOrNumber'.
  28 |   function testA() {
  29 |     x++;
  30 |   }
```

