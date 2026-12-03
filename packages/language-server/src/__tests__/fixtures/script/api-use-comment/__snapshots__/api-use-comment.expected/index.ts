export interface Input {}
export type Component = Marko.Component<Input>;
export default Marko._.template((input: Input) => {
  const component = Marko._.any as Component;
  const state = Marko._.state(component);
  const out = Marko._.any as Marko.Out;
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  __marko_internal_module_1().default._(
    // A `use tags` (or `use class`) comment at the start of a template says the
    // api it is written in: each of these is in a `components` dir, and written
    // in the Tags API.
    {},
  );
  __marko_internal_module_2().default._({});
  __marko_internal_module_3().default._({});
  __marko_internal_module_4().default._({});
  Marko._.noop({ component, state, out, input, $global, $signal });
}, Marko.Component);
declare function __marko_internal_module_1(): typeof import("./components/first.marko");
declare function __marko_internal_module_2(): typeof import("./components/before-export.marko");
declare function __marko_internal_module_3(): typeof import("./components/line.marko");
declare function __marko_internal_module_4(): typeof import("./components/with-doctype.marko");
