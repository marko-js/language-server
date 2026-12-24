export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const greet = Marko._.hoist(() => __marko_internal_hoist__greet);
  const size = Marko._.hoist(() => __marko_internal_hoist__size);
  const __marko_internal_rendered_1 = (() => {
    // Hoisted reads are getters: only functions can be hoisted, which their
    // arguments are passed on to.
    if (true) {
      {
        const greet = Marko._.returned(() => __marko_internal_rendered_2);
        const __marko_internal_rendered_2 =
          __marko_internal_module_1().default._({
            value: (name: string) => name.length,
          });
        {
          const size = Marko._.returned(() => __marko_internal_rendered_3);
          const __marko_internal_rendered_3 =
            __marko_internal_module_1().default._({
              value: (name = "a") => name.length,
            });
          return {
            scope: { greet: greet, size: size },
          };
        }
      }
    } else {
      return undefined;
    }
  })();
  __marko_internal_module_2().default._({
    async value() {
      greet("a");
      // ^?
      greet(1);
      greet.missing;
      for (const length of size) {
        //         ^?
        length;
      }
      // Iterating calls it for each, without arguments.
      for (const length of greet) length;
    },
  });
  var {
    greet: __marko_internal_hoist__greet,
    size: __marko_internal_hoist__size,
  } = Marko._.hoisted(Marko._.readScope(__marko_internal_rendered_1));
  Marko._.noop({ greet, size, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
declare function __marko_internal_module_2(): typeof import("marko/src/core-tags/core/script.d.marko");
