## Diagnostics
### Ln 9, Col 8
```marko
   7 |   ({ x, y = [2] } = { x: 4 });
   8 |   [x = 5, ...y] = [1];
>  9 |   for (x of [1, 2]) {
     |        ^ `x` is a [tag variable](https://markojs.com/docs/reference/language#tag-variables), so a `for...of` cannot assign to it. Loop into a local variable and assign `x` from it instead.
  10 |     console.log(x);
  11 |   }
  12 | }>patterns</button>
```

### Ln 16, Col 23
```marko
  14 | <my-tag|x|>
  15 |   // The tag param shadows the outer `x` so this is not a tag var mutation.
> 16 |   <button onClick() { x = 2; console.log(x) }>shadowed</button>
     |                       ^ `x` is a tag parameter and cannot be assigned to.
  17 | </my-tag>
  18 |
```

