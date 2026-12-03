export interface Input {}
export type Component = Marko.Component<Input>;
export default Marko._.template((input: Input) => {
  const component = Marko._.any as Component;
  const state = Marko._.state(component);
  const out = Marko._.any as Marko.Out;
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Run.Context;
  const __marko_internal_tag_1 = input.renderBody;
  Marko._.renderDynamicTag(__marko_internal_tag_1)(
    // A Class API layout's input is its `renderBody`.
    {},
  );
  Marko._.noop({ component, state, out, input, $global, $signal });
}, Marko.Component);
const __marko_internal_api = "class";
export { __marko_internal_api as "~api" };
//       ^?
