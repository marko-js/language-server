## Diagnostics
### Ln 3, Col 13
```marko
  1 | <const/f() { return 1; }/>
  2 | <const/g=1/>
> 3 | <span>${f().nope}${g.nope}</span>
    |             ^^^^ Property 'nope' does not exist on type '1'.
  4 |
```

### Ln 3, Col 22
```marko
  1 | <const/f() { return 1; }/>
  2 | <const/g=1/>
> 3 | <span>${f().nope}${g.nope}</span>
    |                      ^^^^ Property 'nope' does not exist on type 'number'.
  4 |
```

