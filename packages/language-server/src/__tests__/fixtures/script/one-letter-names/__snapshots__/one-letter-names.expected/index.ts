export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const f = Marko._.hoist(() => __marko_internal_hoist__f);
  const g = Marko._.hoist(() => __marko_internal_hoist__g);
  {
    const f = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._({
      value() {
        return 1;
      },
    });
    {
      const g = Marko._.returned(() => __marko_internal_rendered_2);
      const __marko_internal_rendered_2 = __marko_internal_module_1().default._(
        {
          value: 1,
        },
      );
      Marko._.renderNativeTag("span")({
        [Marko._.content]: (() => {
          [f().nope];
          [g.nope];
          return Marko._.voidBody;
        })(),
      });
      var __marko_internal_hoist__f = f;
      var __marko_internal_hoist__g = g;
    }
  }
  Marko._.noop({ f, g, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
