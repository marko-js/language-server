## Diagnostics
### Ln 9, Col 6
```marko
   7 |
   8 | <box foo:bar="a"/>
>  9 | <box foo:bar=1/>
     |      ^^^^^^^ Type 'number' is not assignable to type 'string'.
  10 | <box foo:bar="a" foo:baz="b"/>
  11 | <input value:parse:=count/>
  12 |
```

### Ln 10, Col 18
```marko
   8 | <box foo:bar="a"/>
   9 | <box foo:bar=1/>
> 10 | <box foo:bar="a" foo:baz="b"/>
     |                  ^^^^^^^ Object literal may only specify known properties, and '"foo:baz"' does not exist in type 'Input'.
  11 | <input value:parse:=count/>
  12 |
```

