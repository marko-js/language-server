export interface Input<T> {
  selected: T;
  tab: Marko.AttrTag<{ value: T; label: (index: number) => string }>;
}
const Input = Marko._.templateOf(<T,>(input: Input<T>) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.forOfTag(
    {
      of: input.tab,
    },
    (tab, i) => {
      Marko._.renderNativeTag("button")({
        disabled: input.selected === tab.value,
        [Marko._.content]: (() => {
          [tab.label(i)];
          return Marko._.voidBody;
        })(),
      });
      return Marko._.voidReturn;
    },
  );
  Marko._.noop({ input, $global, $signal });
});
export default Input;
