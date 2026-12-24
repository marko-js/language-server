export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const Pair = Marko._.hoist(() => __marko_internal_hoist__Pair);
  const Row = Marko._.hoist(() => __marko_internal_hoist__Row);
  const Greet = Marko._.hoist(() => __marko_internal_hoist__Greet);
  {
    const Pair = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._({
      // A <define> with params takes arguments, then its content and attribute tags.
      [Marko._.contentFor(__marko_internal_module_1)]: (
        a: number,
        b: string,
      ) => {
        [a];
        [b];
        return Marko._.voidReturn;
      },
    });
    const __marko_internal_tag_2 = Marko._.given(Pair)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_2)(1, "b");
    const __marko_internal_tag_3 = Marko._.given(Pair)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_3)("a", "b");
    const __marko_internal_tag_4 = Marko._.given(Pair)[0];
    Marko._.renderDynamicTag(__marko_internal_tag_4)(1);
    {
      const Row = Marko._.returned(() => __marko_internal_rendered_5);
      const __marko_internal_rendered_5 = __marko_internal_module_1().default._(
        {
          [Marko._.contentFor(__marko_internal_module_1)]: (
            index: number,
            input: {
              cell: Marko.AttrTag<{ size?: number; content: Marko.Body }>;
            },
          ) => {
            [index];
            const __marko_internal_tag_6 = Marko._.given(input.cell)[0];
            Marko._.renderDynamicTag(__marko_internal_tag_6)({});
            return Marko._.voidReturn;
          },
        },
      );
      const __marko_internal_tag_7 = Marko._.given(Row)[0];
      Marko._.attrTagNames(__marko_internal_tag_7, (input) => {
        input["@cell"];
      });
      Marko._.renderDynamicTag(__marko_internal_tag_7)(1, {
        cell: {
          size: 1,
          ["content"]: Marko._.voidBody,
          [Symbol.iterator]: Marko._.any,
        },
      });
      const __marko_internal_tag_8 = Marko._.given(Row)[0];
      Marko._.attrTagNames(__marko_internal_tag_8, (input) => {
        input["@cell"];
      });
      Marko._.renderDynamicTag(__marko_internal_tag_8)(1, {
        cell: {
          size: "a",
          ["content"]: Marko._.voidBody,
          [Symbol.iterator]: Marko._.any,
        },
      });
      {
        const Greet = Marko._.returned(() => __marko_internal_rendered_9);
        const __marko_internal_rendered_9 =
          __marko_internal_module_1().default._({
            [Marko._.contentFor(__marko_internal_module_1)]: (name: string) => {
              [name];
              return Marko._.voidReturn;
            },
          });
        const __marko_internal_tag_10 = Marko._.namedOrContent(Greet)[1];
        Marko._.renderDynamicTag(__marko_internal_tag_10)("Sam");
        const __marko_internal_tag_11 = Marko._.namedOrContent(Greet)[1];
        Marko._.renderDynamicTag(__marko_internal_tag_11)(1);
        const __marko_internal_tag_12 = Marko._.namedOrContent(Greet)[1];
        Marko._.renderDynamicTag(__marko_internal_tag_12)({
          ["content"]: Marko._.voidBody,
        });
        var __marko_internal_hoist__Pair = Pair;
        var __marko_internal_hoist__Row = Row;
        var __marko_internal_hoist__Greet = Greet;
      }
    }
  }
  Marko._.noop({ Pair, Row, Greet, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/define.d.marko");
