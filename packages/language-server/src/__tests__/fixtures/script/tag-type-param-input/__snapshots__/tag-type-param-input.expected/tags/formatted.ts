export type Input<T extends { id: number }> = T & {
  format: (value: T) => string;
  size?: number;
};
const Input = Marko._.templateOf(
  <T extends { id: number }>(input: Input<T>) => {
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    Marko._.renderNativeTag("b")({
      [Marko._.content]: (() => {
        [input.format(input)];
        return Marko._.voidBody;
      })(),
    });
    Marko._.noop({ input, $global, $signal });
  },
);
export default Input;
