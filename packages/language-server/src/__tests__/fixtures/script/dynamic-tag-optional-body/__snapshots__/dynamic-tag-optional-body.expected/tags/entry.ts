export interface Input extends Omit<Marko.HTML.LI, "content"> {
  content?: Marko.Body<[number]>;
}
const Input: Marko.Template<Input, void> = Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const content = Marko._.hoist(() => __marko_internal_hoist__content);
  const attrs = Marko._.hoist(() => __marko_internal_hoist__attrs);
  {
    const { content, ...attrs } = Marko._.returned(
      () => __marko_internal_rendered_1,
    );
    const __marko_internal_rendered_1 = __marko_internal_module_1().default._({
      value: input,
    });
    Marko._.renderNativeTag("li")({
      ...attrs,
      [Marko._.content]: (() => {
        const __marko_internal_tag_2 = Marko._.given(content)[0];
        Marko._.renderDynamicTag(__marko_internal_tag_2)(1);
        return Marko._.voidBody;
      })(),
    });
    var __marko_internal_hoist__content = content;
    var __marko_internal_hoist__attrs = attrs;
  }
  Marko._.noop({ content, attrs, input, $global, $signal });
});
export default Input;
declare function __marko_internal_module_1(): typeof import("@marko/runtime-tags/tags/const.d.marko");
