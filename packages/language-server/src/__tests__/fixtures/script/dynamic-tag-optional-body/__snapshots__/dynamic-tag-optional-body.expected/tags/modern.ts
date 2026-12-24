// use tags
export interface Input extends Marko.HTML.Button {
  label: string;
  content?: Marko.Body;
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.renderNativeTag("button")({
    title: input.label,
    [Marko._.content]: (() => {
      const __marko_internal_tag_1 = Marko._.given(input.content)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_1)({});
      return Marko._.voidBody;
    })(),
  });
  Marko._.noop({ input, $global, $signal });
});
export default Input;
