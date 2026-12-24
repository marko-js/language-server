import type { Input } from "./component";
export interface Component extends Marko.ComponentOf<
  typeof import("./component.js")
> {}
const SplitButton: Marko.Template<Input, void> & {
  Component: typeof import("./component.js");
} = Marko._.template(
  (input: Input) => {
    const component = Marko._.any as Component;
    const state = Marko._.state(component);
    const out = Marko._.any as Marko.Out;
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    Marko._.renderNativeTag("button")({
      [Marko._.content]: (() => {
        [(input as Input).label];
        return Marko._.voidBody;
      })(),
    });
    Marko._.noop({ component, state, out, input, $global, $signal });
  },
  Marko._.any as typeof import("./component.js"),
);
export default SplitButton;
