## Diagnostics
### Ln 8, Col 34
```marko
   6 |
   7 | static const text = 'from "<baz>"';
>  8 | static const attrs: BazInput = { n: "wrong" };
     |                                  ^ Type 'string' is not assignable to type 'number'.
   9 |
  10 | <baz n=attrs.n/>${text}
  11 | <Baz n="wrong"/>
```

### Ln 11, Col 6
```marko
   9 |
  10 | <baz n=attrs.n/>${text}
> 11 | <Baz n="wrong"/>
     |      ^ Type 'string' is not assignable to type 'number'.
  12 |
```

