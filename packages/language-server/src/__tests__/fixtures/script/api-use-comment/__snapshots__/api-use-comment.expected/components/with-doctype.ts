export interface Input {}
const WithDoctype: Marko.Template<Input, void> = Marko._.template(
  (input: Input) => {
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    Marko._.renderNativeTag("html")(
      /* use tags */ {
        [Marko._.content]: (() => {
          Marko._.renderNativeTag("body")({
            [Marko._.content]: (() => {
              Marko._.renderNativeTag("div")({});
              return Marko._.voidBody;
            })(),
          });
          return Marko._.voidBody;
        })(),
      },
    );
    Marko._.noop({ input, $global, $signal });
  },
);
export default WithDoctype;
