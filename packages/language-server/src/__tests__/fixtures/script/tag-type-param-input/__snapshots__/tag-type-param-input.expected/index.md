## Hovers
### Ln 9, Col 38
```marko
   7 |
   8 | // A type parameter's value is taken, and what else is given keeps its types.
>  9 | <Formatted<T> ...input.data format=(value) => value.id.toFixed()/>
     |                                      ^ (parameter) value: T
  10 | //                                   ^?
  11 | <Formatted<T> ...input.data format=(value) => value.missing/>
  12 | <Formatted<T> ...input.data format=(value) => "" size="a"/>
```

### Ln 14, Col 37
```marko
  12 | <Formatted<T> ...input.data format=(value) => "" size="a"/>
  13 | <Formatted<T> ...input.data/>
> 14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
     |                                     ^ (parameter) value: T
  15 | //                                  ^?
  16 | <${input.row} ...input.data format=(value) => value.missing index="a"/>
  17 | <${input.as} ...input.data format=(value) => value.id.toFixed()/>
```

### Ln 17, Col 36
```marko
  15 | //                                  ^?
  16 | <${input.row} ...input.data format=(value) => value.missing index="a"/>
> 17 | <${input.as} ...input.data format=(value) => value.id.toFixed()/>
     |                                    ^ (parameter) value: T
  18 | //                                 ^?
  19 | <${input.as} ...input.data format=(value) => value.missing/>
  20 |
```

## Diagnostics
### Ln 11, Col 53
```marko
   9 | <Formatted<T> ...input.data format=(value) => value.id.toFixed()/>
  10 | //                                   ^?
> 11 | <Formatted<T> ...input.data format=(value) => value.missing/>
     |                                                     ^^^^^^^ Property 'missing' does not exist on type 'T'.
  12 | <Formatted<T> ...input.data format=(value) => "" size="a"/>
  13 | <Formatted<T> ...input.data/>
  14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
```

### Ln 12, Col 18
```marko
  10 | //                                   ^?
  11 | <Formatted<T> ...input.data format=(value) => value.missing/>
> 12 | <Formatted<T> ...input.data format=(value) => "" size="a"/>
     |                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Argument of type 'T & { format: (value: T) => string; size: string; }' is not assignable to parameter of type 'T & { format: (value: T) => string; size?: number | undefined; }'.
  Type 'T & { format: (value: T) => string; size: string; }' is not assignable to type '{ format: (value: T) => string; size?: number | undefined; }'.
    Types of property 'size' are incompatible.
      Type 'string' is not assignable to type 'number'.
  13 | <Formatted<T> ...input.data/>
  14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
  15 | //                                  ^?
```

### Ln 12, Col 37
```marko
  10 | //                                   ^?
  11 | <Formatted<T> ...input.data format=(value) => value.missing/>
> 12 | <Formatted<T> ...input.data format=(value) => "" size="a"/>
     |                                     ^^^^^ 'value' is declared but its value is never read.
  13 | <Formatted<T> ...input.data/>
  14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
  15 | //                                  ^?
```

### Ln 13, Col 18
```marko
  11 | <Formatted<T> ...input.data format=(value) => value.missing/>
  12 | <Formatted<T> ...input.data format=(value) => "" size="a"/>
> 13 | <Formatted<T> ...input.data/>
     |                  ^^^^^^^^^^ Argument of type 'T' is not assignable to parameter of type 'T & { format: (value: T) => string; size?: number | undefined; }'.
  Type '{ id: number; }' is not assignable to type 'T & { format: (value: T) => string; size?: number | undefined; }'.
    Type '{ id: number; }' is not assignable to type 'T'.
      '{ id: number; }' is assignable to the constraint of type 'T', but 'T' could be instantiated with a different subtype of constraint '{ id: number; }'.
        Type 'T' is not assignable to type '{ format: (value: T) => string; size?: number | undefined; }'.
          Property 'format' is missing in type '{ id: number; }' but required in type '{ format: (value: T) => string; size?: number | undefined; }'.
  14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
  15 | //                                  ^?
  16 | <${input.row} ...input.data format=(value) => value.missing index="a"/>
```

### Ln 16, Col 18
```marko
  14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
  15 | //                                  ^?
> 16 | <${input.row} ...input.data format=(value) => value.missing index="a"/>
     |                  ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Argument of type 'T & { format: (value: T) => any; index: string; }' is not assignable to parameter of type 'T & { format: (value: T) => string; index?: number | undefined; }'.
  Type 'T & { format: (value: T) => any; index: string; }' is not assignable to type '{ format: (value: T) => string; index?: number | undefined; }'.
    Types of property 'index' are incompatible.
      Type 'string' is not assignable to type 'number'.
  17 | <${input.as} ...input.data format=(value) => value.id.toFixed()/>
  18 | //                                 ^?
  19 | <${input.as} ...input.data format=(value) => value.missing/>
```

### Ln 16, Col 53
```marko
  14 | <${input.row} ...input.data format=(value) => value.id.toFixed() index=1/>
  15 | //                                  ^?
> 16 | <${input.row} ...input.data format=(value) => value.missing index="a"/>
     |                                                     ^^^^^^^ Property 'missing' does not exist on type 'T'.
  17 | <${input.as} ...input.data format=(value) => value.id.toFixed()/>
  18 | //                                 ^?
  19 | <${input.as} ...input.data format=(value) => value.missing/>
```

### Ln 19, Col 52
```marko
  17 | <${input.as} ...input.data format=(value) => value.id.toFixed()/>
  18 | //                                 ^?
> 19 | <${input.as} ...input.data format=(value) => value.missing/>
     |                                                    ^^^^^^^ Property 'missing' does not exist on type 'T'.
  20 |
```

