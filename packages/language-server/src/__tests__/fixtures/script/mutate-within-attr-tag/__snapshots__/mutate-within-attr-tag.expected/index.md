## Hovers
### Ln 4, Col 28
```marko
  2 |
  3 | <foo>
> 4 |     <@nested onClick() { count++ }/>
    |                            ^ (property) count: number
  5 |                         // ^?
  6 | </foo>
  7 |
```

## Diagnostics
### Ln 3, Col 2
```marko
  1 | <let/count=1>
  2 |
> 3 | <foo>
    |  ^^^ Unable to find entry point for [custom tag](https://markojs.com/docs/reference/custom-tag#relative-custom-tags) `<foo>`. Did you mean `<for>`?
  4 |     <@nested onClick() { count++ }/>
  5 |                         // ^?
  6 | </foo>
```

