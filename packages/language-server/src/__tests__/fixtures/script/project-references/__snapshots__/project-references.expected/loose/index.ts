export interface Input {
  name: string;
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const greet = Marko._.hoist(() => __marko_internal_hoist__greet);
  {
    const greet = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._({
      value: (name) => `Hello ${name}`,
    });
    Marko._.renderNativeTag("p")({
      [Marko._.content]: (() => {
        [greet(input.nmae)];
        return Marko._.voidBody;
      })(),
    });
    var __marko_internal_hoist__greet = greet;
  }
  Marko._.noop({ greet, input, $global, $signal });
});
export default Input;
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
//         ^?
