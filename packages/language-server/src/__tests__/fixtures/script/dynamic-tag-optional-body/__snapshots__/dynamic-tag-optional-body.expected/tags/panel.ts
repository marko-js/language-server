export type Input = Pick<Marko.HTML.Div, "content">;
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.renderNativeTag("div")({
    ...input,
  });
  Marko._.noop({ input, $global, $signal });
});
export default Input;
