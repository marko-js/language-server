import Formatted from "./tags/formatted.marko";
export interface Input<T extends { id: number }> {
  data: T;
  row: Marko.Body<[T & { format: (value: T) => string; index?: number }]>;
  as?: Marko.Template<T & { format: (value: T) => string }>;
}
export type Component<T extends { id: number }> = Marko.Component<Input<T>>;
const Input = Marko._.templateOf(
  <T extends { id: number }>(input: Input<T>) => {
    const component = Marko._.any as Component<T>;
    const state = Marko._.state(component);
    const out = Marko._.any as Marko.Out;
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    const __marko_internal_tag_1 = Marko._.given(Formatted)[0];
    Marko._.renderDynamicTag(Marko._.signature(__marko_internal_tag_1)<T>)(
      // A type parameter's value is taken, and what else is given keeps its types.
      {
        ...input.data,
        format: (value) => value.id.toFixed(),
      },
    );
    const __marko_internal_tag_2 = Marko._.given(Formatted)[0];
    Marko._.renderDynamicTag(Marko._.signature(__marko_internal_tag_2)<T>)(
      //                                   ^?
      {
        ...input.data,
        format: (value) => value.missing,
      },
    );
    const __marko_internal_tag_3 = Marko._.given(Formatted)[0];
    Marko._.renderDynamicTag(Marko._.signature(__marko_internal_tag_3)<T>)({
      ...input.data,
      format: (value) => "",
      size: "a",
    });
    const __marko_internal_tag_4 = Marko._.given(Formatted)[0];
    Marko._.renderDynamicTag(Marko._.signature(__marko_internal_tag_4)<T>)({
      ...input.data,
    });
    const __marko_internal_tag_5 = Marko._.given(input.row)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_5)({
      ...input.data,
      format: (value) => value.id.toFixed(),
      index: 1,
    });
    const __marko_internal_tag_6 = Marko._.given(input.row)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_6)(
      //                                  ^?
      {
        ...input.data,
        format: (value) => value.missing,
        index: "a",
      },
    );
    const __marko_internal_tag_7 = Marko._.given(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_7)({
      ...input.data,
      format: (value) => value.id.toFixed(),
    });
    const __marko_internal_tag_8 = Marko._.given(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_8)(
      //                                 ^?
      {
        ...input.data,
        format: (value) => value.missing,
      },
    );
    Marko._.noop({ component, state, out, input, $global, $signal });
  },
  Marko.Component,
);
export default Input;
