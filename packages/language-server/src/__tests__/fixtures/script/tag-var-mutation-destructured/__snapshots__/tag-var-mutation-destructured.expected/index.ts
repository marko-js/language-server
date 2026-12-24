export interface Input {
  value: number;
  valueChange: (value: number) => void;
  nested: { "some-key": string; "some-keyChange": (value: string) => void };
  list: number[];
  group?: { size: number; sizeChange: (size: number) => void };
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const value = Marko._.hoist(() => __marko_internal_hoist__value);
  const key = Marko._.hoist(() => __marko_internal_hoist__key);
  const first = Marko._.hoist(() => __marko_internal_hoist__first);
  const rest = Marko._.hoist(() => __marko_internal_hoist__rest);
  const size = Marko._.hoist(() => __marko_internal_hoist__size);
  const total = Marko._.hoist(() => __marko_internal_hoist__total);
  const later = Marko._.hoist(() => __marko_internal_hoist__later);
  {
    const {
      value,
      nested: { "some-key": key },
      list: [first],
      ...rest
    } = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._(
      // Assigning a variable of a pattern calls the change handler beside it.
      {
        value: input,
      },
    );
    const __marko_internal_change__value = Marko._.change(
      "value",
      Marko._.returned(() => __marko_internal_rendered_1),
    );
    void value;
    void value;
    const __marko_internal_change__key = Marko._.change(
      "key",
      "some-key",
      Marko._.returned(() => __marko_internal_rendered_1)?.["nested"],
    );
    void key;
    void key;
    {
      const { group: { size } = { size: 1 } } = Marko._.returned(
        () => __marko_internal_rendered_2,
      );
      const __marko_internal_rendered_2 = __marko_internal_module_1().default._(
        {
          value: input,
        },
      );
      const __marko_internal_change__size = Marko._.change(
        "size",
        Marko._.returned(() => __marko_internal_rendered_2)?.["group"],
      );
      void size;
      void size;
      {
        const { count: total } = Marko._.returned(
          () => __marko_internal_rendered_3,
        );
        const __marko_internal_rendered_3 =
          __marko_internal_module_2().default._({});
        const __marko_internal_change__total = Marko._.change(
          "total",
          "count",
          Marko._.returned(() => __marko_internal_rendered_3),
        );
        void total;
        void total;
        void total;
        Marko._.renderNativeTag("button")({
          onClick() {
            __marko_internal_change__total.total = 1;
            __marko_internal_change__total.total++;
            __marko_internal_change__value.value += 1;
            __marko_internal_change__key.key = "a";
            __marko_internal_change__size.size = 2;
          },
          [Marko._.content]: (() => {
            [total];
            [value];
            [key];
            [size];
            return Marko._.voidBody;
          })(),
        });
        Marko._.renderNativeTag("button")({
          onClick() {
            __marko_internal_change__total.total = "a";
            __marko_internal_change__value.value = "a";
            __marko_internal_change__key.key = 1;
            __marko_internal_change__size.size = "a";
          },
          [Marko._.content]: Marko._.voidBody,
        });
        Marko._.renderNativeTag("button")({
          onClick() {
            first = 1;
            rest = {};
          },
          [Marko._.content]: (() => {
            [first];
            [rest];
            return Marko._.voidBody;
          })(),
        });
        Marko._.renderNativeTag("button")(
          // Marko does not allow assigning a variable above its tag.
          {
            onClick() {
              later = 2;
            },
            [Marko._.content]: (() => {
              [later];
              return Marko._.voidBody;
            })(),
          },
        );
        {
          const later = Marko._.returned(() => __marko_internal_rendered_4);
          const __marko_internal_rendered_4 =
            __marko_internal_module_3().default._({
              value: 1,
            });
          var __marko_internal_hoist__value = value;
          var __marko_internal_hoist__key = key;
          var __marko_internal_hoist__first = first;
          var __marko_internal_hoist__rest = rest;
          var __marko_internal_hoist__size = size;
          var __marko_internal_hoist__total = total;
          var __marko_internal_hoist__later = later;
        }
      }
    }
  }
  Marko._.noop({
    value,
    key,
    first,
    rest,
    size,
    total,
    later,
    input,
    $global,
    $signal,
  });
});
export default Input;
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
declare function __marko_internal_module_2(): typeof import("./tags/counter.marko");
declare function __marko_internal_module_3(): typeof import("@marko/runtime-tags/tags/let.d.marko");
