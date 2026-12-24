## Hovers
### Ln 5, Col 6
```marko
  3 |
  4 | <Greeting name=count/>
> 5 | <p>${count.nope}</p>
    |      ^ (alias) const count: number
import count
  6 | //   ^?
  7 |
```

## Diagnostics
### Ln 4, Col 11
```marko
  2 | import Greeting from "../../lib/src/greeting.marko";
  3 |
> 4 | <Greeting name=count/>
    |           ^^^^ Type 'number' is not assignable to type 'string'.
  5 | <p>${count.nope}</p>
  6 | //   ^?
  7 |
```

### Ln 5, Col 12
```marko
  3 |
  4 | <Greeting name=count/>
> 5 | <p>${count.nope}</p>
    |            ^^^^ Property 'nope' does not exist on type 'number'.
  6 | //   ^?
  7 |
```

