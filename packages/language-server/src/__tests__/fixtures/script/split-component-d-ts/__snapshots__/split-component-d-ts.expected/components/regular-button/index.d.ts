export type Input = Marko.ComponentInput<
  typeof import("./component-browser.js")
>;
export interface Component extends Marko.ComponentOf<
  typeof import("./component-browser.js")
> {}
const RegularButton: Marko.Template<Input, void> & {
  Component: typeof import("./component-browser.js");
} = Marko._.template(
  (input: Input) => {
    const component = Marko._.any as Component;
    const state = Marko._.state(component);
    const out = Marko._.any as Marko.Out;
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    Marko._.noop({ component, state, out, input, $global, $signal });
  },
  Marko._.any as typeof import("./component-browser.js"),
);
export default RegularButton;
