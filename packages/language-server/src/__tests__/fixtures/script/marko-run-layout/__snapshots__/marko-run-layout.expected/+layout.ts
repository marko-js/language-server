export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Run.Context;
  const __marko_internal_tag_1 = input.content;
  Marko._.renderDynamicTag(__marko_internal_tag_1)(
    /* use tags */ // A Tags API layout of a Class API app, which returns its body.
    {},
  );
  var __marko_internal_return = Marko._.returnTag(
    //       ^?
    {
      value: input.content,
    },
  );
  Marko._.noop({ input, $global, $signal });
  return __marko_internal_return;
});
const __marko_internal_api = "tags";
export { __marko_internal_api as "~api" };
