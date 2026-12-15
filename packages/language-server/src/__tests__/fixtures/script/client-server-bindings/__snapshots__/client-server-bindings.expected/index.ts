const __marko_internal_optional = Marko._.any as {
  fmt: typeof fmt | undefined;
  db: typeof db | undefined;
  format: typeof format | undefined;
  lib: typeof lib | undefined;
  query: typeof query | undefined;
  page: typeof page | undefined;
  local: typeof local | undefined;
};
const __marko_internal_defined = Marko._.any as {
  fmt: typeof fmt;
  db: typeof db;
  format: typeof format;
  lib: typeof lib;
  query: typeof query;
  page: typeof page;
  local: typeof local;
};
const fmt = (n: number) => `#${n}`;
const db = { name: "db" };
import { format } from "./lib";
import * as lib from "./lib";
const label = __marko_internal_optional.fmt(1);
console.log(fmt(2), __marko_internal_optional.db.name);
console.log(__marko_internal_optional.fmt(3), db.name);
function query() {
  const fmt = 4;
  return fmt + db.name.length;
}
const page = () =>
  __marko_internal_optional.fmt?.(5) ?? __marko_internal_optional.fmt(6);
const mode = __marko_internal_optional.fmt ? "a" : "b";
export const shared = { fmt: __marko_internal_optional.fmt };
export class Store {
  value = __marko_internal_optional.format(1);
  read() {
    return __marko_internal_optional.lib.store.name;
  }
}
type Formatter = typeof fmt;
export interface Options {
  fmt: Formatter;
  mode: typeof mode;
}
const local = format(3) + fmt(4);
export const exported = __marko_internal_optional.format(5);
export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const fmt = __marko_internal_optional.fmt;
  const db = __marko_internal_defined.db;
  const format = __marko_internal_optional.format;
  const lib = __marko_internal_defined.lib;
  const query = __marko_internal_defined.query;
  const page = __marko_internal_defined.page;
  Marko._.noop({ fmt, db, format, lib, query, page });
  const count = Marko._.hoist(() => __marko_internal_hoist__count);
  const local = Marko._.hoist(() => __marko_internal_hoist__local);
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
        return Marko._.voidBody;
      })(),
    });
    Marko._.renderNativeTag("p")({
      [Marko._.content]: (() => {
        [fmt?.(count)];
        [fmt && fmt(count)];
        [typeof fmt];
        return Marko._.voidBody;
      })(),
    });
    Marko._.renderNativeTag("p")({
      [Marko._.content]: (() => {
        [count ? db?.name : ""];
        return Marko._.voidBody;
      })(),
    });
    Marko._.renderNativeTag("p")({
      [Marko._.content]: (() => {
        [format(count)];
        [lib.store.name];
        return Marko._.voidBody;
      })(),
    });
    Marko._.renderNativeTag("button")({
      onClick() {
        const fmt = __marko_internal_defined.fmt;
        const db = __marko_internal_optional.db;
        const format = __marko_internal_defined.format;
        const lib = __marko_internal_optional.lib;
        const query = __marko_internal_optional.query;
        const page = __marko_internal_optional.page;
        const local = __marko_internal_defined.local;
        Marko._.noop({ fmt, db, format, lib, query, page, local });
        {
          {
            format(count) + lib.store.name;
          }
        }
      },
      [Marko._.content]: Marko._.voidBody,
    });

    fmt;
    //^?
    if (fmt) {
      [fmt(count)];
    }
    Marko._.renderNativeTag("p")({
      "data-x": fmt(count),
      ...{ fmt },
    });
    Marko._.renderNativeTag("button")({
      onClick() {
        const fmt = __marko_internal_defined.fmt;
        const db = __marko_internal_optional.db;
        const format = __marko_internal_defined.format;
        const lib = __marko_internal_optional.lib;
        const query = __marko_internal_optional.query;
        const page = __marko_internal_optional.page;
        const local = __marko_internal_defined.local;
        Marko._.noop({ fmt, db, format, lib, query, page, local });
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
        const fmt = __marko_internal_defined.fmt;
        const db = __marko_internal_optional.db;
        const format = __marko_internal_defined.format;
        const lib = __marko_internal_optional.lib;
        const query = __marko_internal_optional.query;
        const page = __marko_internal_optional.page;
        const local = __marko_internal_defined.local;
        Marko._.noop({ fmt, db, format, lib, query, page, local });
        return () => console.log(fmt(count));
      })(),
      [Marko._.content]: Marko._.voidBody,
    });
    Marko._.renderNativeTag("button")({
      onMouseOver() {
        const fmt = __marko_internal_defined.fmt;
        const db = __marko_internal_optional.db;
        const format = __marko_internal_defined.format;
        const lib = __marko_internal_optional.lib;
        const query = __marko_internal_optional.query;
        const page = __marko_internal_optional.page;
        const local = __marko_internal_defined.local;
        Marko._.noop({ fmt, db, format, lib, query, page, local });
        {
          {
            const fmt = count;
            __marko_internal_change__count.count = fmt + 1;
          }
        }
      },
      [Marko._.content]: Marko._.voidBody,
    });
    __marko_internal_module_2().default._({
      format(n: number) {
        return fmt(n);
      },
      render: () => db.name,
      onSelect() {
        const fmt = __marko_internal_defined.fmt;
        const db = __marko_internal_optional.db;
        const format = __marko_internal_defined.format;
        const lib = __marko_internal_optional.lib;
        const query = __marko_internal_optional.query;
        const page = __marko_internal_optional.page;
        const local = __marko_internal_defined.local;
        Marko._.noop({ fmt, db, format, lib, query, page, local });
        {
          {
            fmt(1) + db.name;
          }
        }
      },
    });
    __marko_internal_module_3().default._({
      onMount() {
        const fmt = __marko_internal_defined.fmt;
        const db = __marko_internal_optional.db;
        const format = __marko_internal_defined.format;
        const lib = __marko_internal_optional.lib;
        const query = __marko_internal_optional.query;
        const page = __marko_internal_optional.page;
        const local = __marko_internal_defined.local;
        Marko._.noop({ fmt, db, format, lib, query, page, local });
        {
          {
            fmt(count);
          }
        }
      },
    });
    __marko_internal_module_4().default._({
      async value() {
        {
          const fmt = __marko_internal_defined.fmt;
          const db = __marko_internal_optional.db;
          const format = __marko_internal_defined.format;
          const lib = __marko_internal_optional.lib;
          const query = __marko_internal_optional.query;
          const page = __marko_internal_optional.page;
          const local = __marko_internal_defined.local;
          Marko._.noop({ fmt, db, format, lib, query, page, local });
          {
            console.log(fmt(count), db.name);
            db;
            //^?
          }
        }
      },
    });
    {
      const local = Marko._.returned(() => __marko_internal_rendered_2);
      const __marko_internal_rendered_2 = __marko_internal_module_5().default._(
        {
          value: (fmt: (n: number) => string) => fmt(1),
        },
      );
      Marko._.forOfTag(
        {
          of: [1],
        },
        (fmt) => {
          [fmt.toFixed()];
          return Marko._.voidReturn;
        },
      );
      var __marko_internal_hoist__count = count;
      var __marko_internal_hoist__local = local;
    }
  }
  Marko._.noop({ count, local, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/let.d.marko");
declare function __marko_internal_module_2(): typeof import("./tags/wrap.marko");
declare function __marko_internal_module_3(): typeof import("@marko/runtime-tags/tags/lifecycle.d.marko");
declare function __marko_internal_module_4(): typeof import("marko/src/core-tags/core/script.d.marko");
declare function __marko_internal_module_5(): typeof import("@marko/runtime-tags/tags/const.d.marko");
