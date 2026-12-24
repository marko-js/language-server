import Child from "./tags/child.marko";
import Repeat from "./tags/repeat.marko";
import Choice from "./tags/choice.marko";
import Tabs from "./tags/tabs.marko";
import Format from "./tags/format.marko";
import Entry from "./tags/entry.marko";
import Panel from "./tags/panel.marko";
import Legacy from "./legacy.marko";
import Modern from "./tags/modern.marko";
export interface Input<T> {
  value: T;
  show?: boolean;
  content?: Marko.Body<[value: T, index: number]>;
  row?: Marko.Body<[{ id: number }]>;
  cell?: Marko.Body<[T]>;
  plain?: Marko.Body;
  as?: Marko.Template<{ size: number }>;
  header?: Marko.AttrTag<{ content: Marko.Body }>;
  price?: Marko.Body<[amount?: number]>;
  amount?: number;
  counted?: Marko.Body<[], { value: number }>;
  total: { content?: Marko.Body<[], { value: number }> };
  item: Marko.AttrTag<
    Omit<Marko.HTML.LI, "content"> & { content: Marko.Body<[number]> }
  >;
  menu: Marko.AttrTag<{
    content?:
      Marko.Body<[{ option?: Marko.AttrTag<{ label: string }> }]> | false;
  }>;
  render?: Marko.Body<[Marko.AttrTag<{ content: Marko.Body }>]>;
  given: Marko.AttrTag<{ content: Marko.Body }>;
  note: Marko.AttrTag<{ title: string; content?: Marko.Body | false }>;
  wrap?: Marko.Body<[options?: { count: number; content: Marko.Body }]>;
  spread?: Marko.Body<[T & { content: Marko.Body }]>;
  mixed?:
    | Marko.Template<T & { content: Marko.Body }>
    | Marko.Body<[T & { content: Marko.Body }]>;
  either?: Marko.Template<
    { text: string } | { title: string; content: Marko.Body }
  >;
  button?: typeof Legacy | typeof Modern;
  unknown: any;
}
const Input = Marko._.templateOf(<T,>(input: Input<T>) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const counted = Marko._.hoist(() => __marko_internal_hoist__counted);
  const total = Marko._.hoist(() => __marko_internal_hoist__total);
  const Menu = Marko._.hoist(() => __marko_internal_hoist__Menu);
  const __marko_internal_tag_1 = Marko._.given(input.content)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_1)(
    // A name that is not given renders nothing, so it is checked as when it is.
    input.value,
    1,
  );
  const __marko_internal_tag_2 = Marko._.given(input.content)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_2)(input.value, "a");
  const __marko_internal_tag_3 = Marko._.given(input.content)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_3)(input.value);
  const __marko_internal_tag_4 = Marko._.given(input.show && input.content)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_4)(input.value, 1);
  const __marko_internal_tag_5 = Marko._.given(input.show && input.content)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_5)(input.value, "a");
  const __marko_internal_tag_6 = Marko._.given(input.row)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_6)({
    id: 1,
  });
  const __marko_internal_tag_7 = Marko._.given(input.row)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_7)({
    id: "a",
  });
  const __marko_internal_tag_8 = Marko._.given(input.cell)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_8)(input.value);
  const __marko_internal_tag_9 = Marko._.given(input.cell)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_9)(1);
  const __marko_internal_tag_10 = Marko._.given(input.price)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_10)(input.amount);
  const __marko_internal_tag_11 = Marko._.given(input.price)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_11)("a");
  const __marko_internal_tag_12 = Marko._.given(input.as)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_12)({
    size: 1,
  });
  const __marko_internal_tag_13 = Marko._.given(input.as)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_13)({
    size: "a",
  });
  const __marko_internal_tag_14 = Marko._.given(input.show && Child)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_14)({
    size: "a",
  });
  const __marko_internal_tag_15 = Marko._.given(input.counted)[0];
  {
    const counted = Marko._.returned(() => __marko_internal_rendered_15);
    const __marko_internal_rendered_15 = Marko._.renderDynamicTag(
      __marko_internal_tag_15,
    )({});
    Marko._.renderNativeTag("b")({
      [Marko._.content]: (() => {
        [counted.toFixed()];
        return Marko._.voidBody;
      })(),
    });
    const __marko_internal_tag_16 = Marko._.given(input.total)[0];
    {
      const total = Marko._.returned(() => __marko_internal_rendered_16);
      const __marko_internal_rendered_16 = Marko._.renderDynamicTag(
        __marko_internal_tag_16,
      )({});
      Marko._.renderNativeTag("b")({
        [Marko._.content]: (() => {
          [total.toFixed()];
          return Marko._.voidBody;
        })(),
      });
      const __marko_internal_tag_17 = Marko._.given(input.item)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_17)(1);
      const __marko_internal_tag_18 = Marko._.given(input.item)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_18)("a");
      const __marko_internal_tag_19 = Marko._.givenOrContent(input.plain)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_19)(
        // Content is then rendered alone, whatever the tag takes.
        {
          [Marko._.contentFor(__marko_internal_tag_19)]: Marko._.voidBody,
        },
      );
      const __marko_internal_tag_20 = Marko._.givenOrContent(input.row)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_20)({
        id: 1,
        [Marko._.contentFor(__marko_internal_tag_20)]: Marko._.voidBody,
      });
      const __marko_internal_tag_21 = Marko._.givenOrContent(input.content)[1];
      Marko._.renderDynamicTag(__marko_internal_tag_21)(input.value, 1, {
        ["content"]: Marko._.voidBody,
      });
      const __marko_internal_tag_22 = Marko._.givenOrContent(input.as)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_22)({
        size: 1,
        [Marko._.contentFor(__marko_internal_tag_22)]: Marko._.voidBody,
      });
      const __marko_internal_tag_23 = Marko._.givenOrContent(
        input.show && Child,
      )[0];
      Marko._.renderDynamicTag(__marko_internal_tag_23)({
        size: 1,
        [Marko._.contentFor(__marko_internal_tag_23)]: Marko._.voidBody,
      });
      const __marko_internal_tag_24 = Marko._.givenOrContent(input.header)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_24)({
        [Marko._.contentFor(__marko_internal_tag_24)]: Marko._.voidBody,
      });
      const __marko_internal_tag_25 = Marko._.givenOrContent(input.note)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_25)({
        [Marko._.contentFor(__marko_internal_tag_25)]: (() => {
          [input.note.title];
          return Marko._.voidBody;
        })(),
      });
      const __marko_internal_tag_26 = Marko._.givenOrContent(input.render)[1];
      Marko._.renderDynamicTag(__marko_internal_tag_26)(input.given, {
        ["content"]: (() => {
          const __marko_internal_tag_27 = Marko._.given(input.given)[0];
          Marko._.renderDynamicTag(__marko_internal_tag_27)({});
          return Marko._.voidBody;
        })(),
      });
      const __marko_internal_tag_28 = Marko._.givenOrContent(Child)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_28)({
        size: 1,
        [Marko._.contentFor(__marko_internal_tag_28)]: Marko._.voidBody,
      });
      const __marko_internal_tag_29 = Marko._.givenOrContent(input.given)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_29)({
        [Marko._.contentFor(__marko_internal_tag_29)]: Marko._.voidBody,
      });
      const __marko_internal_tag_30 = Marko._.given(input.given)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_30)({
        ...input.given,
      });
      const __marko_internal_tag_31 = Marko._.given(input.note)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_31)({
        ...input.note,
      });
      const __marko_internal_tag_32 = Marko._.givenOrContent(input.content)[1];
      Marko._.renderDynamicTag(__marko_internal_tag_32)(
        // Its arguments, attributes and attribute tags are still checked.
        input.value,
        "a",
        {
          ["content"]: Marko._.voidBody,
        },
      );
      const __marko_internal_tag_33 = Marko._.givenOrContent(input.row)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_33)({
        id: "a",
        [Marko._.contentFor(__marko_internal_tag_33)]: Marko._.voidBody,
      });
      const __marko_internal_tag_34 = Marko._.givenOrContent(input.wrap)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_34)({
        count: "a",
        [Marko._.contentFor(__marko_internal_tag_34)]: Marko._.voidBody,
      });
      const __marko_internal_tag_35 = Marko._.givenOrContent(input.wrap)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_35)({
        count: 1,
        [Marko._.contentFor(__marko_internal_tag_35)]: Marko._.voidBody,
      });
      const __marko_internal_tag_36 = Marko._.givenOrContent(input.spread)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_36)({
        ...input.value,
        [Marko._.contentFor(__marko_internal_tag_36)]: Marko._.voidBody,
      });
      const __marko_internal_tag_37 = Marko._.givenOrContent(input.mixed)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_37)({
        ...input.value,
        [Marko._.contentFor(__marko_internal_tag_37)]: Marko._.voidBody,
      });
      const __marko_internal_tag_38 = Marko._.givenOrContent(input.as)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_38)({
        size: "a",
        [Marko._.contentFor(__marko_internal_tag_38)]: Marko._.voidBody,
      });
      const __marko_internal_tag_39 = Marko._.givenOrContent(
        input.show && Tabs,
      )[0];
      Marko._.attrTagNames(__marko_internal_tag_39, (input) => {
        input["@tab"];
      });
      Marko._.renderDynamicTag(__marko_internal_tag_39)({
        tab: {
          label: "a",
          [Marko._.contentFor(__marko_internal_tag_39, "tab")]: (n) => {
            [n.missing];
            return Marko._.voidReturn;
          },
          [Symbol.iterator]: Marko._.any,
        },
        [Marko._.contentFor(__marko_internal_tag_39)]: Marko._.voidBody,
      });
      const __marko_internal_tag_40 = Marko._.givenOrContent(
        input.show && Tabs,
      )[0];
      Marko._.attrTagNames(__marko_internal_tag_40, (input) => {
        input["@tab"];
      });
      Marko._.renderDynamicTag(__marko_internal_tag_40)({
        tab: {
          label: 1,
          [Marko._.contentFor(__marko_internal_tag_40, "tab")]:
            Marko._.voidBody,
          [Symbol.iterator]: Marko._.any,
        },
        [Marko._.contentFor(__marko_internal_tag_40)]: Marko._.voidBody,
      });
      const __marko_internal_tag_41 = Marko._.givenOrContent(
        input.show && Format,
      )[0];
      Marko._.renderDynamicTag(__marko_internal_tag_41)({
        value: 1,
        format: (n: number) => n.toFixed(),
        [Marko._.contentFor(__marko_internal_tag_41)]: Marko._.voidBody,
      });
      const __marko_internal_tag_42 = Marko._.givenOrContent(
        input.show && Format,
      )[0];
      Marko._.renderDynamicTag(__marko_internal_tag_42)({
        value: 1,
        format: 1,
        [Marko._.contentFor(__marko_internal_tag_42)]: Marko._.voidBody,
      });
      const __marko_internal_tag_43 = Marko._.given(input.show && Repeat)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_43)({
        items: [1],
        // But for a tag that takes content, which is checked with it.
        [Marko._.contentFor(__marko_internal_tag_43)]: (item) => {
          [item.missing];
          return Marko._.voidReturn;
        },
      });
      const __marko_internal_tag_44 = Marko._.given(input.show && Repeat)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_44)({
        items: 1,
        [Marko._.contentFor(__marko_internal_tag_44)]: (item) => {
          [item];
          return Marko._.voidReturn;
        },
      });
      const __marko_internal_tag_45 = Marko._.givenOrContent(
        input.show && "a",
      )[0];
      Marko._.renderDynamicTag(__marko_internal_tag_45)({
        href: "/",
        [Marko._.contentFor(__marko_internal_tag_45)]: Marko._.voidBody,
      });
      const __marko_internal_tag_46 = Marko._.given(input.show && Choice)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_46)({
        mode: "custom",
        [Marko._.contentFor(__marko_internal_tag_46)]: (n) => {
          [n.toFixed()];
          return Marko._.voidReturn;
        },
      });
      const __marko_internal_tag_47 = Marko._.givenOrContent(
        input.show && Choice,
      )[0];
      Marko._.renderDynamicTag(__marko_internal_tag_47)({
        mode: "text",
        text: "a",
        [Marko._.contentFor(__marko_internal_tag_47)]: Marko._.voidBody,
      });
      const __marko_internal_tag_48 = Marko._.givenOrContent(input.either)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_48)({
        text: "a",
        [Marko._.contentFor(__marko_internal_tag_48)]: Marko._.voidBody,
      });
      const __marko_internal_tag_49 = Marko._.givenOrContent(input.either)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_49)({
        title: "a",
        [Marko._.contentFor(__marko_internal_tag_49)]: Marko._.voidBody,
      });
      const __marko_internal_tag_50 = Marko._.given(Entry)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_50)({
        class: "a",
        // Marko 5's types have a `renderBody` for an element, which a tag's input may extend.
        [Marko._.contentFor(__marko_internal_tag_50)]: (n) => {
          [n.toFixed()];
          return Marko._.voidReturn;
        },
      });
      const __marko_internal_tag_51 = Marko._.given(input.show && Entry)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_51)({
        class: "a",
        [Marko._.contentFor(__marko_internal_tag_51)]: (n) => {
          [n.missing];
          return Marko._.voidReturn;
        },
      });
      const __marko_internal_tag_52 = Marko._.givenOrContent(Panel)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_52)({
        [Marko._.contentFor(__marko_internal_tag_52)]: Marko._.voidBody,
      });
      const __marko_internal_tag_53 = Marko._.givenOrContent(input.button)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_53)({
        label: "Save",
        [Marko._.contentFor(__marko_internal_tag_53)]: Marko._.voidBody,
      });
      const __marko_internal_tag_54 = Marko._.givenOrContent(input.button)[0];
      Marko._.renderDynamicTag(__marko_internal_tag_54)({
        label: 1,
        [Marko._.contentFor(__marko_internal_tag_54)]: Marko._.voidBody,
      });
      const __marko_internal_tag_55 = Marko._.given(input.menu)[0];
      Marko._.attrTagNames(__marko_internal_tag_55, (input) => {
        input["@option"];
      });
      Marko._.renderDynamicTag(__marko_internal_tag_55)(
        // Content that may be `false` is checked as when it is not.
        {
          option: {
            label: 1,
            [Symbol.iterator]: Marko._.any,
          },
        },
      );
      {
        const Menu = Marko._.returned(() => __marko_internal_rendered_56);
        const __marko_internal_rendered_56 =
          __marko_internal_module_1().default._({
            value: input.menu,
          });
        const __marko_internal_tag_57 = Marko._.given(Menu)[0];
        Marko._.attrTagNames(__marko_internal_tag_57, (input) => {
          input["@option"];
        });
        Marko._.renderDynamicTagWithRestAttrTags(
          __marko_internal_tag_57,
          Marko._.signature(__marko_internal_tag_57),
          Marko._.actualInput,
        )({
          [Marko._.restAttrTags]: [
            Marko._.forOfAttrTag(
              {
                of: [1],
              },
              (i) =>
                Marko._.attrTags(__marko_internal_tag_57)([
                  {
                    option: {
                      label: i,
                      [Symbol.iterator]: Marko._.any,
                    },
                  },
                ]),
            ),
          ],
          ...Marko._.givenAttrTags("option"),
        });
        const __marko_internal_tag_58 = Marko._.givenOrContent(
          input.unknown,
        )[1];
        Marko._.renderDynamicTag(__marko_internal_tag_58)(
          // One of no known type takes anything.
          "a",
          1,
          {
            ["content"]: Marko._.voidBody,
          },
        );
        var __marko_internal_hoist__counted = counted;
        var __marko_internal_hoist__total = total;
        var __marko_internal_hoist__Menu = Menu;
      }
    }
  }
  Marko._.noop({ counted, total, Menu, input, $global, $signal });
});
export default Input;
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
