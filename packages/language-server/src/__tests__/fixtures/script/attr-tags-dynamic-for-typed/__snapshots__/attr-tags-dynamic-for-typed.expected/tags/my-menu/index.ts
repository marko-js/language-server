export interface Input {
  menuitem?: Marko.AttrTag<{
    content: Marko.Body<
      [
        {
          foo: string;
        },
      ]
    >;
  }>;
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.forOfTag(
    {
      of: input.menuitem,
    },
    (item) => {
      const __marko_internal_tag_1 = Marko._.given(item.content)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_1)({
        foo: "foo",
      });
      return Marko._.voidReturn;
    },
  );
  Marko._.noop({ input, $global, $signal });
});
export default Input;
