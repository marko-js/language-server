## Diagnostics
### Ln 46, Col 32
```marko
  44 | // A name that is not given renders nothing, so it is checked as when it is.
  45 | <${input.content}(input.value, 1)/>
> 46 | <${input.content}(input.value, "a")/>
     |                                ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  47 | <${input.content}(input.value)/>
  48 | <${input.show && input.content}(input.value, 1)/>
  49 | <${input.show && input.content}(input.value, "a")/>
```

### Ln 47, Col 2
```marko
  45 | <${input.content}(input.value, 1)/>
  46 | <${input.content}(input.value, "a")/>
> 47 | <${input.content}(input.value)/>
     |  ^^^^^^^^^^^^^^^^ Expected 2 arguments, but got 1.
  48 | <${input.show && input.content}(input.value, 1)/>
  49 | <${input.show && input.content}(input.value, "a")/>
  50 | <${input.row} id=1/>
```

### Ln 49, Col 46
```marko
  47 | <${input.content}(input.value)/>
  48 | <${input.show && input.content}(input.value, 1)/>
> 49 | <${input.show && input.content}(input.value, "a")/>
     |                                              ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  50 | <${input.row} id=1/>
  51 | <${input.row} id="a"/>
  52 | <${input.cell}(input.value)/>
```

### Ln 51, Col 15
```marko
  49 | <${input.show && input.content}(input.value, "a")/>
  50 | <${input.row} id=1/>
> 51 | <${input.row} id="a"/>
     |               ^^ Type 'string' is not assignable to type 'number'.
  52 | <${input.cell}(input.value)/>
  53 | <${input.cell}(1)/>
  54 | <${input.price}(input.amount)/>
```

### Ln 53, Col 16
```marko
  51 | <${input.row} id="a"/>
  52 | <${input.cell}(input.value)/>
> 53 | <${input.cell}(1)/>
     |                ^ Argument of type '1' is not assignable to parameter of type 'T & ([T] extends [1] ? 1 : T)'.
  Type 'number' is not assignable to type 'T'.
    'T' could be instantiated with an arbitrary type which could be unrelated to 'number'.
  54 | <${input.price}(input.amount)/>
  55 | <${input.price}("a")/>
  56 | <${input.as} size=1/>
```

### Ln 55, Col 17
```marko
  53 | <${input.cell}(1)/>
  54 | <${input.price}(input.amount)/>
> 55 | <${input.price}("a")/>
     |                 ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  56 | <${input.as} size=1/>
  57 | <${input.as} size="a"/>
  58 | <${input.show && Child} size="a"/>
```

### Ln 57, Col 14
```marko
  55 | <${input.price}("a")/>
  56 | <${input.as} size=1/>
> 57 | <${input.as} size="a"/>
     |              ^^^^ Type 'string' is not assignable to type 'number'.
  58 | <${input.show && Child} size="a"/>
  59 | <${input.counted}/counted/>
  60 | <b>${counted.toFixed()}</b>
```

### Ln 58, Col 25
```marko
  56 | <${input.as} size=1/>
  57 | <${input.as} size="a"/>
> 58 | <${input.show && Child} size="a"/>
     |                         ^^^^ Type 'string' is not assignable to type 'number'.
  59 | <${input.counted}/counted/>
  60 | <b>${counted.toFixed()}</b>
  61 | <${input.total}/total/>
```

### Ln 64, Col 16
```marko
  62 | <b>${total.toFixed()}</b>
  63 | <${input.item}(1)/>
> 64 | <${input.item}("a")/>
     |                ^^^ Argument of type 'string' is not assignable to parameter of type 'number'.
  65 |
  66 | // Content is then rendered alone, whatever the tag takes.
  67 | <${input.plain}>Fallback</>
```

### Ln 75, Col 2
```marko
  73 | <${input.note}>${input.note.title}</>
  74 | <${input.render}(input.given)><${input.given}/></>
> 75 | <${Child} size=1>Not taken</>
     |  ^^^^^^^^ Object literal may only specify known properties, and '[Marko._.contentFor(__marko_internal_tag_28)]' does not exist in type 'Input'.
  76 | <${input.given}>Not taken</>
  77 | <${input.given} ...input.given/>
  78 | <${input.note} ...input.note/>
```

### Ln 76, Col 2
```marko
  74 | <${input.render}(input.given)><${input.given}/></>
  75 | <${Child} size=1>Not taken</>
> 76 | <${input.given}>Not taken</>
     |  ^^^^^^^^^^^^^^ Type of computed property's value is '() => Void', which is not assignable to type 'never'.
  77 | <${input.given} ...input.given/>
  78 | <${input.note} ...input.note/>
  79 |
```

### Ln 81, Col 19
```marko
  79 |
  80 | // Its arguments, attributes and attribute tags are still checked.
> 81 | <${input.content}(input.value, "a")>Fallback</>
     |                   ^ Argument of type '[T, "a", { content: () => Void; }]' is not assignable to parameter of type '[value: T, index: number] | [value: T, index: number, ContentOnly]'.
  Type '[T, "a", { content: () => Void; }]' is not assignable to type '[value: T, index: number, ContentOnly]'.
    Type at position 1 in source is not compatible with type at position 1 in target.
      Type 'string' is not assignable to type 'number'.
  82 | <${input.row} id="a">Fallback</>
  83 | <${input.wrap} count="a">Content</>
  84 | <${input.wrap} count=1>Content</>
```

### Ln 82, Col 15
```marko
  80 | // Its arguments, attributes and attribute tags are still checked.
  81 | <${input.content}(input.value, "a")>Fallback</>
> 82 | <${input.row} id="a">Fallback</>
     |               ^^ Type 'string' is not assignable to type 'number'.
  83 | <${input.wrap} count="a">Content</>
  84 | <${input.wrap} count=1>Content</>
  85 | <${input.spread} ...input.value>Content</>
```

### Ln 83, Col 16
```marko
  81 | <${input.content}(input.value, "a")>Fallback</>
  82 | <${input.row} id="a">Fallback</>
> 83 | <${input.wrap} count="a">Content</>
     |                ^^^^^ Type 'string' is not assignable to type 'number'.
  84 | <${input.wrap} count=1>Content</>
  85 | <${input.spread} ...input.value>Content</>
  86 | <${input.mixed} ...input.value>Content</>
```

### Ln 87, Col 14
```marko
  85 | <${input.spread} ...input.value>Content</>
  86 | <${input.mixed} ...input.value>Content</>
> 87 | <${input.as} size="a">Fallback</>
     |              ^^^^ Type 'string' is not assignable to type 'number'.
  88 | <${input.show && Tabs}><@tab|n| label="a">${n.missing}</@tab>Fallback</>
  89 | <${input.show && Tabs}><@tab label=1>A</@tab>Fallback</>
  90 | <${input.show && Format} value=1 format=((n: number) => n.toFixed())>Fallback</>
```

### Ln 88, Col 47
```marko
  86 | <${input.mixed} ...input.value>Content</>
  87 | <${input.as} size="a">Fallback</>
> 88 | <${input.show && Tabs}><@tab|n| label="a">${n.missing}</@tab>Fallback</>
     |                                               ^^^^^^^ Property 'missing' does not exist on type 'number'.
  89 | <${input.show && Tabs}><@tab label=1>A</@tab>Fallback</>
  90 | <${input.show && Format} value=1 format=((n: number) => n.toFixed())>Fallback</>
  91 | <${input.show && Format} value=1 format=1>Fallback</>
```

### Ln 89, Col 30
```marko
  87 | <${input.as} size="a">Fallback</>
  88 | <${input.show && Tabs}><@tab|n| label="a">${n.missing}</@tab>Fallback</>
> 89 | <${input.show && Tabs}><@tab label=1>A</@tab>Fallback</>
     |                              ^^^^^ Type 'number' is not assignable to type 'string'.
  90 | <${input.show && Format} value=1 format=((n: number) => n.toFixed())>Fallback</>
  91 | <${input.show && Format} value=1 format=1>Fallback</>
  92 |
```

### Ln 91, Col 34
```marko
  89 | <${input.show && Tabs}><@tab label=1>A</@tab>Fallback</>
  90 | <${input.show && Format} value=1 format=((n: number) => n.toFixed())>Fallback</>
> 91 | <${input.show && Format} value=1 format=1>Fallback</>
     |                                  ^^^^^^ Type 'number' is not assignable to type '(...args: any) => string'.
  92 |
  93 | // But for a tag that takes content, which is checked with it.
  94 | <${input.show && Repeat}|item| items=[1]>${item.missing}</>
```

### Ln 94, Col 49
```marko
  92 |
  93 | // But for a tag that takes content, which is checked with it.
> 94 | <${input.show && Repeat}|item| items=[1]>${item.missing}</>
     |                                                 ^^^^^^^ Property 'missing' does not exist on type 'number'.
  95 | <${input.show && Repeat}|item| items=1>${item}</>
  96 | <${input.show && "a"} href="/">Link</>
  97 | <${input.show && Choice}|n| mode="custom">${n.toFixed()}</>
```

### Ln 95, Col 32
```marko
  93 | // But for a tag that takes content, which is checked with it.
  94 | <${input.show && Repeat}|item| items=[1]>${item.missing}</>
> 95 | <${input.show && Repeat}|item| items=1>${item}</>
     |                                ^^^^^ Type 'number' is not assignable to type 'unknown[]'.
  96 | <${input.show && "a"} href="/">Link</>
  97 | <${input.show && Choice}|n| mode="custom">${n.toFixed()}</>
  98 | <${input.show && Choice} mode="text" text="a">Fallback</>
```

### Ln 104, Col 42
```marko
  102 | // Marko 5's types have a `renderBody` for an element, which a tag's input may extend.
  103 | <${Entry}|n| class="a">${n.toFixed()}</>
> 104 | <${input.show && Entry}|n| class="a">${n.missing}</>
      |                                          ^^^^^^^ Property 'missing' does not exist on type 'number'.
  105 | <${Panel}>Content</>
  106 | <${input.button} label="Save">Content</>
  107 | <${input.button} label=1>Content</>
```

### Ln 107, Col 18
```marko
  105 | <${Panel}>Content</>
  106 | <${input.button} label="Save">Content</>
> 107 | <${input.button} label=1>Content</>
      |                  ^^^^^ Type 'number' is not assignable to type 'string'.
  108 |
  109 | // Content that may be `false` is checked as when it is not.
  110 | <${input.menu}><@option label=1/></>
```

### Ln 110, Col 25
```marko
  108 |
  109 | // Content that may be `false` is checked as when it is not.
> 110 | <${input.menu}><@option label=1/></>
      |                         ^^^^^ Type 'number' is not assignable to type 'string'.
  111 | <const/Menu=input.menu/>
  112 | <Menu><for|i| of=[1]><@option label=i/></for></Menu>
  113 |
```

### Ln 112, Col 31
```marko
  110 | <${input.menu}><@option label=1/></>
  111 | <const/Menu=input.menu/>
> 112 | <Menu><for|i| of=[1]><@option label=i/></for></Menu>
      |                               ^^^^^ Type 'number' is not assignable to type 'string'.
  113 |
  114 | // One of no known type takes anything.
  115 | <${input.unknown}("a", 1)>Fallback</>
```

