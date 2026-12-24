// use class
export interface Input {
  label: string;
  renderBody?: Marko.Body;
}
export type Component = Marko.Component<Input>;
const Input: Marko.Template<Input, void> & {
  Component: typeof Marko.Component;
} = Marko._.template((input: Input) => {
  const component = Marko._.any as Component;
  const state = Marko._.state(component);
  const out = Marko._.any as Marko.Out;
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.renderNativeTag("button")({
    title: input.label,
    [Marko._.content]: (() => {
      const __marko_internal_tag_1 = Marko._.given(input.renderBody)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_1)({});
      return Marko._.voidBody;
    })(),
  });
  Marko._.noop({ component, state, out, input, $global, $signal });
}, Marko.Component);
export default Input;
