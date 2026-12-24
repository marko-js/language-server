## Diagnostics
### Ln 25, Col 19
```marko
  23 |
  24 | // @ts-ignore
> 25 | <for|item| of=[1] bogus=1>
     |                   ^^^^^^^ Tag does not support the `bogus` attribute.
  26 |   ${item.missing}
  27 | </for>
  28 |
```

### Ln 29, Col 1
```marko
  27 | </for>
  28 |
> 29 | // @ts-expect-error
     | ^^^^^^^^^^^^^^^^^^^ Unused '@ts-expect-error' directive.
  30 | <input value="nothing to expect"/>
  31 |
  32 | // Not its body, as for any tag.
```

### Ln 7, Col 5
```marko
   5 | // @ts-ignore
   6 | <div bogus=1>
>  7 |   ${missing}
     |     ^^^^^^^ Cannot find name 'missing'.
   8 | </div>
   9 |
  10 | <!-- @ts-expect-error an html comment -->
```

### Ln 17, Col 5
```marko
  15 | // @ts-ignore
  16 | <if=missing>
> 17 |   ${missing}
     |     ^^^^^^^ Cannot find name 'missing'.
  18 | </if>
  19 | // @ts-ignore
  20 | <else if=missing>
```

### Ln 21, Col 5
```marko
  19 | // @ts-ignore
  20 | <else if=missing>
> 21 |   ${missing}
     |     ^^^^^^^ Cannot find name 'missing'.
  22 | </else>
  23 |
  24 | // @ts-ignore
```

### Ln 26, Col 10
```marko
  24 | // @ts-ignore
  25 | <for|item| of=[1] bogus=1>
> 26 |   ${item.missing}
     |          ^^^^^^^ Property 'missing' does not exist on type 'number'.
  27 | </for>
  28 |
  29 | // @ts-expect-error
```

### Ln 35, Col 3
```marko
  33 | // @ts-ignore
  34 | <script>
> 35 |   missing();
     |   ^^^^^^^ Cannot find name 'missing'.
  36 | </script>
  37 |
  38 | // @ts-expect-error
```

### Ln 44, Col 4
```marko
  42 | // @ts-ignore
  43 | <field value=missing valueChange=missing>
> 44 |   <@hint text=missing/>
     |    ^^^^^ Object literal may only specify known properties, and '"hint"' does not exist in type 'Input'.
  45 | </field>
  46 |
  47 | // One is for the next line, not one after it.
```

### Ln 44, Col 15
```marko
  42 | // @ts-ignore
  43 | <field value=missing valueChange=missing>
> 44 |   <@hint text=missing/>
     |               ^^^^^^^ Cannot find name 'missing'.
  45 | </field>
  46 |
  47 | // One is for the next line, not one after it.
```

### Ln 60, Col 11
```marko
  58 |   // @ts-ignore
  59 |   Hello
> 60 |   <a href=missing>Link</a>
     |           ^^^^^^^ Cannot find name 'missing'.
  61 | </div>
  62 | <div>
  63 |   // @ts-ignore
```

### Ln 65, Col 5
```marko
  63 |   // @ts-ignore
  64 |   Hello
> 65 |   ${missing}
     |     ^^^^^^^ Cannot find name 'missing'.
  66 | </div>
  67 |
```

