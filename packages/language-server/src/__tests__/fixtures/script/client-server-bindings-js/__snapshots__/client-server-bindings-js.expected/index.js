const __marko_internal_missing = /** @type {{
fmt: undefined;
db: undefined;
}} */ (Marko._.any);
const fmt = (/** @type {number} */ n) => `#${n}`;
const db = { name: "db" };
/** @typedef {Record<string, unknown>} Input */
export default Marko._.template(
  /**
   * @param {Input} input
   */
  (input) => {
    const $signal = /** @type {AbortSignal} */ (Marko._.any);
    const $global = /** @type {Marko.Global} */ (Marko._.any);
    const count = Marko._.hoist(() => __marko_internal_hoist__count);
    {
      const count = Marko._.returned(() => __marko_internal_rendered_1);
      const __marko_internal_rendered_1 = __marko_internal_module_1().default._(
        {
          value: 0,
        },
      );
      const __marko_internal_change__count = Marko._.change(
        "count",
        "value",
        __marko_internal_rendered_1,
      );
      Marko._.renderNativeTag("p")({
        [Marko._.content]: (() => {
          [fmt(count)];
          [fmt?.(count)];
          [db.name];
          return Marko._.voidBody;
        })(),
      });
      Marko._.renderNativeTag("button")({
        onClick() {
          const db = __marko_internal_missing.db;
          Marko._.noop({ db });
          {
            {
              __marko_internal_change__count.count +=
                fmt(count).length + db.name.length;
            }
          }
        },
        [Marko._.content]: Marko._.voidBody,
      });

      fmt;
      //^?
      db;
      //^?
      var __marko_internal_hoist__count = count;
    }
    Marko._.noop({ count, input, $global, $signal });
  },
);
function __marko_internal_module_1() {
  return /** @type {typeof import("@marko/runtime-tags/tags/let.d.marko")} */ (
    Marko._.any
  );
}
