const __marko_internal_missing = Marko._.any as {
  fmt: undefined;
  db: undefined;
  format: undefined;
  lib: undefined;
  query: undefined;
  page: undefined;
  shared: undefined;
};
const fmt = (n: number) => `#${n}`;
const db = { name: "db" };
import { format } from "./lib";
import * as lib from "./lib";
const label = fmt(1) + db.name;
console.log(
  fmt(2),
  format(2),
  __marko_internal_missing.db.name,
  __marko_internal_missing.lib.store.name,
);
console.log(
  __marko_internal_missing.fmt(3),
  __marko_internal_missing.format(3),
  db.name,
  lib.store.name,
);
function query() {
  const fmt = 4;
  return fmt + db.name.length;
}
const page = () => __marko_internal_missing.fmt?.(5);
const shared = { db: __marko_internal_missing.db, fmt };
export const exported = format(5) + lib.store.name;
export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const count = Marko._.hoist(() => __marko_internal_hoist__count);
  const local2 = Marko._.hoist(() => __marko_internal_hoist__local2);
  {
    const count = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._({
      value: 0,
    });
    const __marko_internal_change__count = Marko._.change(
      "count",
      "value",
      __marko_internal_rendered_1,
    );
    Marko._.renderNativeTag("p")({
      [Marko._.content]: (() => {
        [label];
        [fmt(count)];
        [db.name];
        [format(count)];
        [lib.store.name];
        return Marko._.voidBody;
      })(),
    });

    db;
    //^?
    Marko._.renderNativeTag("p")({
      "data-x": db.name,
      ...{ fmt },
    });
    Marko._.renderNativeTag("button")({
      onClick() {
        const db = __marko_internal_missing.db;
        const lib = __marko_internal_missing.lib;
        const query = __marko_internal_missing.query;
        const page = __marko_internal_missing.page;
        Marko._.noop({ db, lib, query, page });
        {
          {
            __marko_internal_change__count.count +=
              fmt(count).length + db.name.length;
          }
        }
      },
      [Marko._.content]: Marko._.voidBody,
    });
    Marko._.renderNativeTag("button")({
      onDblClick: (() => {
        const db = __marko_internal_missing.db;
        const lib = __marko_internal_missing.lib;
        const query = __marko_internal_missing.query;
        const page = __marko_internal_missing.page;
        Marko._.noop({ db, lib, query, page });
        return () => console.log(db?.name);
      })(),
      [Marko._.content]: Marko._.voidBody,
    });
    Marko._.renderNativeTag("button")({
      onMouseOver() {
        const db = __marko_internal_missing.db;
        const lib = __marko_internal_missing.lib;
        const query = __marko_internal_missing.query;
        const page = __marko_internal_missing.page;
        Marko._.noop({ db, lib, query, page });
        {
          {
            const db = count;
            __marko_internal_change__count.count = db + 1;
          }
        }
      },
      [Marko._.content]: Marko._.voidBody,
    });
    Marko._.renderNativeTag("input")({
      value: String(count),
      valueChange(v) {
        __marko_internal_change__count.count =
          fmt(Number(v)).length + db.name.length;
      },
    });
    __marko_internal_module_2().default._({
      format(n: number) {
        return fmt(n) + db.name;
      },
      render: () => db.name,
      onSelect() {
        fmt(1);
      },
    });
    __marko_internal_module_3().default._({
      onMount() {
        const db = __marko_internal_missing.db;
        const lib = __marko_internal_missing.lib;
        const query = __marko_internal_missing.query;
        const page = __marko_internal_missing.page;
        Marko._.noop({ db, lib, query, page });
        {
          {
            fmt(count);
          }
        }
      },
      this: (() => {
        const db = __marko_internal_missing.db;
        const lib = __marko_internal_missing.lib;
        const query = __marko_internal_missing.query;
        const page = __marko_internal_missing.page;
        Marko._.noop({ db, lib, query, page });
        return { name: db?.name };
      })(),
    });
    __marko_internal_module_4().default._({
      async value() {
        {
          const db = __marko_internal_missing.db;
          const lib = __marko_internal_missing.lib;
          const query = __marko_internal_missing.query;
          const page = __marko_internal_missing.page;
          Marko._.noop({ db, lib, query, page });
          {
            console.log(fmt(count), format(count), db.name, lib.store.name);
            db;
            //^?
          }
        }
      },
    });
    {
      const local2 = Marko._.returned(() => __marko_internal_rendered_2);
      const __marko_internal_rendered_2 = __marko_internal_module_5().default._(
        {
          value: (fmt: (n: number) => string) => fmt(1),
        },
      );
      var __marko_internal_hoist__count = count;
      var __marko_internal_hoist__local2 = local2;
    }
  }
  Marko._.noop({ count, local2, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/let.d.marko");
declare function __marko_internal_module_2(): typeof import("./tags/wrap.marko");
declare function __marko_internal_module_3(): typeof import("@marko/runtime-tags/tags/lifecycle.d.marko");
declare function __marko_internal_module_4(): typeof import("marko/src/core-tags/core/script.d.marko");
declare function __marko_internal_module_5(): typeof import("@marko/runtime-tags/tags/const.d.marko");
