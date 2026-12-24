## Diagnostics
### Ln 10, Col 14
```marko
   8 | // The names' constraints are what they are checked by, given or not.
   9 | <${input.as} title="a"/>
> 10 | <${input.as} title=1/>
     |              ^^^^^^^ Argument of type '{ title: number; }' is not assignable to parameter of type 'NativeTags[Given<Name>]["input"] & NoAttrTagsIn<NativeTags[Given<Name>]["input"]>'.
  Type '{ title: number; }' is not assignable to type 'NativeTags[Given<Name>]["input"]'.
    Type '{ title: number; }' is not assignable to type 'A | Button'.
      Type '{ title: number; }' is not assignable to type 'Button'.
        Types of property 'title' are incompatible.
          Type 'number' is not assignable to type 'AttrString'.
  11 | <${input.as || "a"} title="a">text</>
  12 | <${input.as} title="a">text</>
  13 |
```

