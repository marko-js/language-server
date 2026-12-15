export interface Input {
  format(n: number): string;
  render(): string;
  onSelect?(): void;
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  Marko._.renderNativeTag("p")({
    [Marko._.content]: (() => {
      [input.format(1)];
      return Marko._.voidBody;
    })(),
  });
  Marko._.noop({ input, $global, $signal });
});
export default Input;
