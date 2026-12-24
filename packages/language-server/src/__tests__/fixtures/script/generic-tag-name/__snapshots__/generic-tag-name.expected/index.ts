export interface Input<
  S extends keyof Marko.NativeTags,
  A extends "a" | "button",
> {
  as: S;
  link: A;
}
// As a name of the constraint's type
declare const anyTag: keyof Marko.NativeTags;
declare const linkTag: "a" | "button";
export type Component<
  S extends keyof Marko.NativeTags,
  A extends "a" | "button",
> = Marko.Component<Input<S, A>>;
const Input = Marko._.templateOf(
  <S extends keyof Marko.NativeTags, A extends "a" | "button">(
    input: Input<S, A>,
  ) => {
    const component = Marko._.any as Component<S, A>;
    const state = Marko._.state(component);
    const out = Marko._.any as Marko.Out;
    const $signal = Marko._.any as AbortSignal;
    const $global = Marko._.any as Marko.Global;
    const __marko_internal_tag_1 = Marko._.given(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_1)({
      class: "x",
      onClick() {},
    });
    const __marko_internal_tag_2 = Marko._.given(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_2)({
      class: 1,
    });
    const __marko_internal_tag_3 = Marko._.given(input.as)[0];
    Marko._.attrTagNames(__marko_internal_tag_3, (input) => {
      input["@item"];
    });
    Marko._.renderDynamicTag(__marko_internal_tag_3)(
      // A native tag has no attribute tags: once, repeated, in an <if> and a <for>.
      {
        item: {
          [Symbol.iterator]: Marko._.any,
        },
      },
    );
    const __marko_internal_tag_4 = Marko._.given(input.as)[0];
    Marko._.attrTagNames(__marko_internal_tag_4, (input) => {
      input["@item"];
      input["@item"];
    });
    Marko._.renderDynamicTagWithRestAttrTags(
      __marko_internal_tag_4,
      Marko._.signature(__marko_internal_tag_4),
      Marko._.actualInput,
    )({
      item: {
        [Symbol.iterator]: Marko._.any,
      },
      [Marko._.restAttrTags]: [
        {
          item: {
            [Symbol.iterator]: Marko._.any,
          },
        },
      ],
    });
    const __marko_internal_tag_5 = Marko._.given(input.as)[0];
    Marko._.attrTagNames(__marko_internal_tag_5, (input) => {
      input["@item"];
    });
    Marko._.renderDynamicTagWithRestAttrTags(
      __marko_internal_tag_5,
      Marko._.signature(__marko_internal_tag_5),
      Marko._.actualInput,
    )({
      [Marko._.restAttrTags]: [
        input.as
          ? {
              item: {
                [Symbol.iterator]: Marko._.any,
              },
            }
          : Marko._.never,
      ],
      ...Marko._.givenAttrTags("item"),
    });
    const __marko_internal_tag_6 = Marko._.given(input.as)[0];
    Marko._.attrTagNames(__marko_internal_tag_6, (input) => {
      input["@item"];
    });
    Marko._.renderDynamicTagWithRestAttrTags(
      __marko_internal_tag_6,
      Marko._.signature(__marko_internal_tag_6),
      Marko._.actualInput,
    )({
      [Marko._.restAttrTags]: [
        Marko._.forOfAttrTag(
          {
            of: [1],
          },
          (x) =>
            Marko._.attrTags(__marko_internal_tag_6)([
              {
                item: {
                  title: `${x}`,
                  [Symbol.iterator]: Marko._.any,
                },
              },
            ]),
        ),
      ],
      ...Marko._.givenAttrTags("item"),
    });
    const __marko_internal_tag_7 = Marko._.givenOrContent(input.as)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_7)({
      class: ["a", "b"],
      title: "x",
      [Marko._.contentFor(__marko_internal_tag_7)]: Marko._.voidBody,
    });
    const __marko_internal_tag_8 = Marko._.given(input.link)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_8)({
      class: "x",
    });
    const __marko_internal_tag_9 = Marko._.given(input.link)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_9)({
      href: "/",
    });
    const __marko_internal_tag_10 = Marko._.given(input.as || "div")[0];
    Marko._.renderDynamicTag(__marko_internal_tag_10)({
      class: "x",
    });
    Marko._.renderNativeTag("div")(
      // As a concrete name
      {
        class: 1,
      },
    );
    Marko._.renderNativeTag("button")({
      href: "/",
    });
    const __marko_internal_tag_11 = Marko._.given(anyTag)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_11)({
      class: 1,
    });
    const __marko_internal_tag_12 = Marko._.given(linkTag)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_12)({
      href: "/",
    });
    Marko._.noop({ component, state, out, input, $global, $signal });
  },
  Marko.Component,
);
export default Input;
