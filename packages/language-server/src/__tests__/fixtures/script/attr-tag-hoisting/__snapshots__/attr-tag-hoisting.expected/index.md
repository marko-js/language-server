## Hovers
### Ln 12, Col 6
```marko
  10 |
  11 | <script>
> 12 |   nested;
     |      ^ const nested: (() => 1) & Iterable<1>
  13 |   // ^?
  14 | </script>
  15 |
```

## Diagnostics
### Ln 1, Col 2
```marko
> 1 | <foo>
    |  ^^^ Unable to find entry point for [custom tag](https://markojs.com/docs/reference/custom-tag#relative-custom-tags) `<foo>`. Did you mean `<for>`?
  2 |   <@section>
  3 |     <const/nested=() => 1>
  4 |   </@section>
```

