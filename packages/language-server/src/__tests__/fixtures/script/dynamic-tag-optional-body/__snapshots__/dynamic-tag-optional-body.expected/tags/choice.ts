export type Input =
  | { mode: "custom"; content: Marko.Body<[number]> }
  | { mode: "text"; text: string };
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  if (input.mode === "custom") {
    const __marko_internal_tag_1 = Marko._.given(input.content)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_1)(1);
  } else {
    [input.text];
  }
  Marko._.noop({ input, $global, $signal });
});
export default Input;
