## Diagnostics
### Ln 13, Col 17
```marko
  11 | <span title=input.tip.content>
  12 |   <${input.tip}(1)/>
> 13 |   <${input.tip}("1")/>
     |                 ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  14 | </span>
  15 | <if(input.help.renderBody)>
  16 |   <${input.help}(1)/>
```

### Ln 17, Col 18
```marko
  15 | <if(input.help.renderBody)>
  16 |   <${input.help}(1)/>
> 17 |   <${input.help}("1")/>
     |                  ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  18 | </if>
  19 | <${input.label} text="a">Label</>
  20 | <${input.label} content="a">Label</>
```

### Ln 20, Col 17
```marko
  18 | </if>
  19 | <${input.label} text="a">Label</>
> 20 | <${input.label} content="a">Label</>
     |                 ^^^^^^^ Object literal may only specify known properties, and 'content' does not exist in type '{ text?: string | undefined; renderBody: Body<[], void>; } & { renderBody?: unknown; }'.
  21 |
```

