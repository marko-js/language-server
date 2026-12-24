const x = 1;
const y = 2;
export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const hoistedFromStaticMember = Marko._.hoist(
    () => __marko_internal_hoist__hoistedFromStaticMember,
  );
  const hoistedFromDynamicMember = Marko._.hoist(
    () => __marko_internal_hoist__hoistedFromDynamicMember,
  );
  const __marko_internal_tag_1 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_1, (input) => {
    input["@a"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_1,
    Marko._.signature(__marko_internal_tag_1),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
    ],
    ...Marko._.givenAttrTags("a"),
  });
  const __marko_internal_tag_2 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_2, (input) => {
    input["@a"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_2,
    Marko._.signature(__marko_internal_tag_2),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? Marko._.never
        : {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          },
    ],
    ...Marko._.givenAttrTags("a"),
  });
  const __marko_internal_tag_3 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_3, (input) => {
    input["@a"];
    input["@b"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_3,
    Marko._.signature(__marko_internal_tag_3),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : {
            b: {
              [Symbol.iterator]: Marko._.any,
            },
          },
    ],
    ...Marko._.givenAttrTags("a", "b"),
  });
  const __marko_internal_tag_4 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_4, (input) => {
    input["@a"];
    input["@b"];
    input["@c"];
    input["@d"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_4,
    Marko._.signature(__marko_internal_tag_4),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : y
          ? {
              b: {
                [Symbol.iterator]: Marko._.any,
              },
            }
          : !y
            ? {
                c: {
                  [Symbol.iterator]: Marko._.any,
                },
              }
            : {
                d: {
                  [Symbol.iterator]: Marko._.any,
                },
              },
    ],
    ...Marko._.givenAttrTags("a", "b", "c", "d"),
  });
  const __marko_internal_tag_5 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_5, (input) => {
    input["@a"];
    input["@b"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_5,
    Marko._.signature(__marko_internal_tag_5),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : undefined
          ? {
              b: {
                [Symbol.iterator]: Marko._.any,
              },
            }
          : Marko._.never,
    ],
    ...Marko._.givenAttrTags("a", "b"),
  });
  const __marko_internal_tag_6 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_6, (input) => {
    input["@a"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_6,
    Marko._.signature(__marko_internal_tag_6),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
    ],
    ...Marko._.givenAttrTags("a"),
  });
  const __marko_internal_tag_7 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_7, (input) => {
    input["@a"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_7,
    Marko._.signature(__marko_internal_tag_7),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      undefined
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
    ],
    ...Marko._.givenAttrTags("a"),
  });
  const __marko_internal_tag_8 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_8, (input) => {
    input["@a"];
    input["@b"];
  });
  Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_8,
    Marko._.signature(__marko_internal_tag_8),
    Marko._.actualInput,
  )({
    x: 1,
    [Marko._.restAttrTags]: [
      x
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
      y
        ? {
            b: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
    ],
    ...Marko._.givenAttrTags("a", "b"),
  });
  const __marko_internal_tag_9 = Marko._.given(custom)[0];
  Marko._.attrTagNames(__marko_internal_tag_9, (input) => {
    input["@a"];
    input["@a"];
    input["@b"];
    input["@b"];
  });
  const __marko_internal_rendered_9 = Marko._.renderDynamicTagWithRestAttrTags(
    __marko_internal_tag_9,
    Marko._.signature(__marko_internal_tag_9),
    Marko._.actualInput,
  )({
    x: 1,
    // hi
    a: {
      b: 1,
      [Marko._.contentFor(__marko_internal_tag_9, "a")]: (() => {
        {
          const hoistedFromStaticMember = Marko._.returned(
            () => __marko_internal_rendered_10,
          );
          const __marko_internal_rendered_10 =
            __marko_internal_module_1().default._({
              value: () => 1 as const,
            });
          return () => {
            return new (class MarkoReturn<Return = void> {
              readonly [Marko._.scope] = {
                hoistedFromStaticMember: hoistedFromStaticMember,
              };
              declare return: Return;
              constructor(_?: Return) {}
            })();
          };
        }
      })(),
      [Symbol.iterator]: Marko._.any,
    },
    b: {
      [Symbol.iterator]: Marko._.any,
    },
    [Marko._.restAttrTags]: [
      x
        ? {
            b: {
              [Marko._.contentFor(__marko_internal_tag_9, "b")]: (() => {
                {
                  const hoistedFromDynamicMember = Marko._.returned(
                    () => __marko_internal_rendered_11,
                  );
                  const __marko_internal_rendered_11 =
                    __marko_internal_module_1().default._({
                      value: () => 2 as const,
                    });
                  return () => {
                    return new (class MarkoReturn<Return = void> {
                      readonly [Marko._.scope] = {
                        hoistedFromDynamicMember: hoistedFromDynamicMember,
                      };
                      declare return: Return;
                      constructor(_?: Return) {}
                    })();
                  };
                }
              })(),
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
      y
        ? {
            a: {
              [Symbol.iterator]: Marko._.any,
            },
          }
        : Marko._.never,
    ],
  });
  __marko_internal_module_2().default._({
    value() {
      hoistedFromStaticMember;
      //^?
      hoistedFromDynamicMember; // TODO: this should be better and include `undefined` as a possible value
      //^?
    },
  });
  var {
    hoistedFromStaticMember: __marko_internal_hoist__hoistedFromStaticMember,
    hoistedFromDynamicMember: __marko_internal_hoist__hoistedFromDynamicMember,
  } = Marko._.hoisted(Marko._.readScope(__marko_internal_rendered_9));
  Marko._.noop({
    hoistedFromStaticMember,
    hoistedFromDynamicMember,
    input,
    $global,
    $signal,
  });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
declare function __marko_internal_module_2(): typeof import("@marko/runtime-tags/tags/effect.d.marko");
