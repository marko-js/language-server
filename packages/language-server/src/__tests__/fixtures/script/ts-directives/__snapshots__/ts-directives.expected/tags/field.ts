export interface Input {
  value: string;
  valueChange:
    ((value: string) => void) | ((value: string, event: Event) => void);
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.renderNativeTag("input")({
    value: input.value,
  });
  Marko._.noop({ input, $global, $signal });
});
export default Input;
