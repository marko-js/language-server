import B from "./card.marko";
export interface Input {}
export type Component = Marko.Component<Input>;
export default Marko._.template((input: Input) => {
  const component = Marko._.any as Component;
  const state = Marko._.state(component);
  const out = Marko._.any as Marko.Out;
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const __marko_internal_tag_1 = Marko._.given(B)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_1)({
    n: "x",
  });
  Marko._.renderNativeTag("p")({
    [Marko._.content]: Marko._.voidBody,
  });
  Marko._.renderNativeTag("div")({
    ...5,
  });
  Marko._.forOfTag(
    {
      of: 5,
    },
    (i) => {
      [i];
      return Marko._.voidReturn;
    },
  );
  Marko._.forUntilTag(
    {
      until: {},
    },
    (i) => {
      [i];
      return Marko._.voidReturn;
    },
  );
  Marko._.forTag({}, (i) => {
    [i];
    return Marko._.voidReturn;
  });
  Marko._.noop({ component, state, out, input, $global, $signal });
}, Marko.Component);
