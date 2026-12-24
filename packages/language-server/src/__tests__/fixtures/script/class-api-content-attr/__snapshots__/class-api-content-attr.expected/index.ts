// Beside a `renderBody`, `content` is an attribute as any other.
export interface Input {
  tip: Marko.AttrTag<{ content: string; renderBody: Marko.Body<[number]> }>;
  help: Marko.AttrTag<
    | { content: string; renderBody?: never }
    | { content?: never; renderBody: Marko.Body<[number]> }
  >;
  label?: Marko.Template<{ text?: string; renderBody: Marko.Body }>;
}
class Component extends Marko.Component<Input> {}
export { type Component };
const Input: Marko.Template<Input, void> & { Component: typeof Component } =
  Marko._.template((input: Input) => {
    const component = Marko._.any as Component;
    const state = Marko._.state(component);
    const out = Marko._.any as Marko.Out;
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    Marko._.renderNativeTag("span")({
      title: input.tip.content,
      [Marko._.content]: (() => {
        const __marko_internal_tag_1 = Marko._.given(input.tip)[0];
        Marko._.renderDynamicTag(__marko_internal_tag_1)(1);
        const __marko_internal_tag_2 = Marko._.given(input.tip)[0];
        Marko._.renderDynamicTag(__marko_internal_tag_2)("1");
        return Marko._.voidBody;
      })(),
    });
    if (input.help.renderBody) {
      const __marko_internal_tag_3 = Marko._.given(input.help)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_3)(1);
      const __marko_internal_tag_4 = Marko._.given(input.help)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_4)("1");
    }
    const __marko_internal_tag_5 = Marko._.givenOrContent(input.label)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_5)({
      text: "a",
      [Marko._.contentFor(__marko_internal_tag_5)]: Marko._.voidBody,
    });
    const __marko_internal_tag_6 = Marko._.givenOrContent(input.label)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_6)({
      content: "a",
      [Marko._.contentFor(__marko_internal_tag_6)]: Marko._.voidBody,
    });
    Marko._.noop({ component, state, out, input, $global, $signal });
  }, Component);
export default Input;
