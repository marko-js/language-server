export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const a = Marko._.hoist(() => __marko_internal_hoist__a);
  const b = Marko._.hoist(() => __marko_internal_hoist__b);
  const c = Marko._.hoist(() => __marko_internal_hoist__c);
  const d = Marko._.hoist(() => __marko_internal_hoist__d);
  const e = Marko._.hoist(() => __marko_internal_hoist__e);
  const f = Marko._.hoist(() => __marko_internal_hoist__f);
  const g = Marko._.hoist(() => __marko_internal_hoist__g);
  const h = Marko._.hoist(() => __marko_internal_hoist__h);
  const i = Marko._.hoist(() => __marko_internal_hoist__i);
  const j = Marko._.hoist(() => __marko_internal_hoist__j);
  const __marko_internal_rendered_1 = Marko._.renderNativeTagWithScope("div")({
    [Marko._.content]: (() => {
      {
        const {
          a,
          b,
          c = "default" as const,
          nested: { d },
          "some-alias": e,
          ["computed"]: f,
          ...g
        } = Marko._.returned(() => __marko_internal_rendered_2);
        const __marko_internal_rendered_2 =
          __marko_internal_module_1().default._({
            value: {
              a: 1,
              b: "hello!",
              c: undefined,
              nested: {
                d: 2,
                dChange(v: number) {},
              },
              "some-alias": 3,
              computed: 4,
              other: true,
            } as const,
          });
        {
          const [h, i, , ...j] = Marko._.returned(
            () => __marko_internal_rendered_3,
          );
          const __marko_internal_rendered_3 =
            __marko_internal_module_1().default._({
              value: [1, 2, 3, 4, 5] as const,
            });
          [
            () => {
              a;
              //^?
              b;
              //^?
              c;
              //^?
              d;
              //^?
              e;
              //^?
              f;
              //^?
              g;
              //^?
              h;
              //^?
              i;
              //^?
              j;
              //^?
            },
          ];
          return () => {
            return new (class MarkoReturn<Return = void> {
              readonly [Marko._.scope] = {
                a: a,
                b: b,
                c: c,
                d: d,
                e: e,
                f: f,
                g: g,
                h: h,
                i: i,
                j: j,
              };
              declare return: Return;
              constructor(_?: Return) {}
            })();
          };
        }
      }
    })(),
  });
  var {
    a: __marko_internal_hoist__a,
    b: __marko_internal_hoist__b,
    c: __marko_internal_hoist__c,
    d: __marko_internal_hoist__d,
    e: __marko_internal_hoist__e,
    f: __marko_internal_hoist__f,
    g: __marko_internal_hoist__g,
    h: __marko_internal_hoist__h,
    i: __marko_internal_hoist__i,
    j: __marko_internal_hoist__j,
  } = Marko._.hoisted(Marko._.readScope(__marko_internal_rendered_1));
  Marko._.noop({ a, b, c, d, e, f, g, h, i, j, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/let.d.marko");
