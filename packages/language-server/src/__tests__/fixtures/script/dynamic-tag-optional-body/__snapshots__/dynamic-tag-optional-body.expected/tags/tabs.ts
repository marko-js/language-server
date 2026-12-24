export interface Input {
  tab: Marko.AttrTag<{ label: string; content: Marko.Body<[number]> }>;
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.forOfTag(
    {
      of: input.tab,
    },
    (tab, i) => {
      Marko._.renderNativeTag("b")({
        [Marko._.content]: (() => {
          [tab.label];
          return Marko._.voidBody;
        })(),
      });
      const __marko_internal_tag_1 = Marko._.given(tab.content)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_1)(i);
      return Marko._.voidReturn;
    },
  );
  Marko._.noop({ input, $global, $signal });
});
export default Input;
