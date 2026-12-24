## Diagnostics
### Ln 6, Col 7
```marko
  4 | </define>
  5 | <Pair(1, "b")/>
> 6 | <Pair("a", "b")/>
    |       ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  7 | <Pair(1)/>
  8 |
  9 | <define/Row|index: number, input: { cell: Marko.AttrTag<{ size?: number, content: Marko.Body }> }|>
```

### Ln 7, Col 2
```marko
   5 | <Pair(1, "b")/>
   6 | <Pair("a", "b")/>
>  7 | <Pair(1)/>
     |  ^^^^ Expected 2 arguments, but got 1.
   8 |
   9 | <define/Row|index: number, input: { cell: Marko.AttrTag<{ size?: number, content: Marko.Body }> }|>
  10 |   ${index} <${input.cell}/>
```

### Ln 16, Col 10
```marko
  14 | </Row>
  15 | <Row(1)>
> 16 |   <@cell size="a">One</@cell>
     |          ^^^^ Type 'string' is not assignable to type 'number'.
  17 | </Row>
  18 |
  19 | <define/Greet|name: string|>Hi ${name}</define>
```

### Ln 21, Col 8
```marko
  19 | <define/Greet|name: string|>Hi ${name}</define>
  20 | <Greet("Sam")></Greet>
> 21 | <Greet(1)></Greet>
     |        ^ Argument of type 'number' is not assignable to parameter of type 'string'.
  22 | <Greet()>Hello</Greet>
  23 |
```

### Ln 22, Col 2
```marko
  20 | <Greet("Sam")></Greet>
  21 | <Greet(1)></Greet>
> 22 | <Greet()>Hello</Greet>
     |  ^^^^^ Argument of type '{ content: () => Void; }' is not assignable to parameter of type 'string'.
  23 |
```

