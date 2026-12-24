## Diagnostics
### Ln 7, Col 13
```marko
  5 | }
  6 |
> 7 | <const/body=input.renderBody/>
    |             ^^^^^^^^^^^^^^^^ `renderBody` is the Marko 5 (class API) name for body content, which the tags API passes as [`content`](https://markojs.com/docs/reference/language#tag-content): read `content` instead.
  8 | <${body}/>
  9 |
```

