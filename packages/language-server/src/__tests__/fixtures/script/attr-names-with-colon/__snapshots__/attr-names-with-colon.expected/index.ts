function parse(value: string) {
  return parseInt(value, 10);
}
export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const count = Marko._.hoist(() => __marko_internal_hoist__count);
  {
    const count = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._(
      // In the Tags API only a bound attribute has a modifier (`value:parse:=x`):
      // any other colon is part of the attribute's name.
      {
        value: 1,
      },
    );
    const __marko_internal_change__count = Marko._.change(
      "count",
      "value",
      __marko_internal_rendered_1,
    );
    __marko_internal_module_2().default._({
      "foo:bar": "a",
    });
    __marko_internal_module_2().default._({
      "foo:bar": 1,
    });
    __marko_internal_module_2().default._({
      "foo:bar": "a",
      "foo:baz": "b",
    });
    Marko._.renderNativeTag("input")({
      value: count,
      valueChange(
        // @ts-ignore
        _count,
      ) {
        __marko_internal_change__count.count = parse(_count);
      },
    });
    var __marko_internal_hoist__count = count;
  }
  Marko._.noop({ count, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/let.d.marko");
declare function __marko_internal_module_2(): typeof import("./tags/box.marko");
