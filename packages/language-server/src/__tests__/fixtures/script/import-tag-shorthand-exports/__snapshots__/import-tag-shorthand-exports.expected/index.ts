export { extra as other } from "./tags/baz.marko";
export * from "./tags/baz.marko";
export type { Input as BazInput } from "./tags/baz.marko";
import type { BazInput } from "./index.marko";
import Baz from /* a */ "./tags/baz.marko";
const text = 'from "<baz>"';
const attrs: BazInput = { n: "wrong" };
export interface Input {}
export type Component = Marko.Component<Input>;
export default Marko._.template((input: Input) => {
  const component = Marko._.any as Component;
  const state = Marko._.state(component);
  const out = Marko._.any as Marko.Out;
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  __marko_internal_module_1().default._({
    n: attrs.n,
  });
  [text];
  const __marko_internal_tag_1 = Marko._.given(Baz)[0];
  Marko._.renderDynamicTag(__marko_internal_tag_1)({
    n: "wrong",
  });
  Marko._.noop({ component, state, out, input, $global, $signal });
}, Marko.Component);
declare function __marko_internal_module_1(): typeof import("./tags/baz.marko");
