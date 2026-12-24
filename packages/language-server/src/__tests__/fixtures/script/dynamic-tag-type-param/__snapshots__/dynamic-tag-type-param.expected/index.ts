export type Value<Multi extends boolean> = Multi extends true
  ? { value: string[] }
  : { value: string };
export interface Input<Name extends "a" | "button", Multi extends boolean> {
  as?: Name;
  field?: Marko.Template<Value<Multi>>;
  value: Value<Multi>;
}
export type Component<
  Name extends "a" | "button",
  Multi extends boolean,
> = Marko.Component<Input<Name, Multi>>;
const Input = Marko._.templateOf(
  <Name extends "a" | "button", Multi extends boolean>(
    input: Input<Name, Multi>,
  ) => {
    const component = Marko._.any as Component<Name, Multi>;
    const state = Marko._.state(component);
    const out = Marko._.any as Marko.Out;
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    const __marko_internal_tag_1 = Marko._.given(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_1)(
      // The names' constraints are what they are checked by, given or not.
      {
        title: "a",
      },
    );
    const __marko_internal_tag_2 = Marko._.given(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_2)({
      title: 1,
    });
    const __marko_internal_tag_3 = Marko._.givenOrContent(input.as || "a")[0];
    Marko._.renderDynamicTag(__marko_internal_tag_3)({
      title: "a",
      [Marko._.contentFor(__marko_internal_tag_3)]: Marko._.voidBody,
    });
    const __marko_internal_tag_4 = Marko._.givenOrContent(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_4)({
      title: "a",
      [Marko._.contentFor(__marko_internal_tag_4)]: Marko._.voidBody,
    });
    const __marko_internal_tag_5 = Marko._.given(input.field)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_5)(
      // An input that depends on one takes a value of the same type.
      {
        ...input.value,
      },
    );
    Marko._.noop({ component, state, out, input, $global, $signal });
  },
  Marko.Component,
);
export default Input;
