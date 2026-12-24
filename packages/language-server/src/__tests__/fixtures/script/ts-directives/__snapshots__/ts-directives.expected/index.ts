export interface Input {}
export default Marko._.template((input: Input) => {
  const $signal = Marko._.any as AbortSignal;
  const $global = Marko._.any as Marko.Global;
  const count = Marko._.hoist(() => __marko_internal_hoist__count);
  Marko._.renderNativeTag("input")({
    bogus: 1,
  });
  Marko._.renderNativeTag("div")(
    // Up to the tag's content.
    {
      bogus: 1,
      [Marko._.content]: (() => {
        [missing];
        return Marko._.voidBody;
      })(),
    },
  );
  Marko._.renderNativeTag("input")({
    bogus: 1,
  });
  if (missing) {
    [missing];
  } else if (missing) {
    [missing];
  }
  Marko._.forOfTag(
    {
      of: [1],
      bogus: 1,
    },
    (item) => {
      [item.missing];
      return Marko._.voidReturn;
    },
  );
  Marko._.renderNativeTag("input")({
    value: "nothing to expect",
  });
  __marko_internal_module_1().default._(
    // Not its body, as for any tag.
    {
      async value() {
        missing();
      },
    },
  );
  {
    const count: string = Marko._.returned(() => __marko_internal_rendered_1);
    const __marko_internal_rendered_1 = __marko_internal_module_2().default._({
      value: 1,
    });
    Marko._.attrTagNames(__marko_internal_module_3, (input) => {
      input["@hint"];
    });
    __marko_internal_module_3().default._(
      // Its attributes' too, but not those of its attribute tags.
      {
        value: missing,
        valueChange: missing,
        hint: {
          text: missing,
          [Symbol.iterator]: Marko._.any,
        },
      },
    );
    Marko._.renderNativeTag("div")(
      // One is for the next line, not one after it.
      {
        [Marko._.content]: (() => {
          Marko._.renderNativeTag("a")({
            href: missing,
            [Marko._.content]: Marko._.voidBody,
          });
          return Marko._.voidBody;
        })(),
      },
    );
    Marko._.renderNativeTag("div")({
      [Marko._.content]: (() => {
        // @ts-ignore
        // Why.
        [missing];
        return Marko._.voidBody;
      })(),
    });
    Marko._.renderNativeTag("div")({
      [Marko._.content]: (() => {
        Marko._.renderNativeTag("a")({
          href: missing,
          [Marko._.content]: Marko._.voidBody,
        });
        return Marko._.voidBody;
      })(),
    });
    Marko._.renderNativeTag("div")({
      [Marko._.content]: (() => {
        [missing];
        return Marko._.voidBody;
      })(),
    });
    var __marko_internal_hoist__count = count;
  }
  Marko._.noop({ count, input, $global, $signal });
});
declare function __marko_internal_module_1(): typeof import("marko/src/core-tags/core/script.d.marko");
declare function __marko_internal_module_2(): typeof import("@marko/runtime-tags/tags/let.d.marko");
declare function __marko_internal_module_3(): typeof import("./tags/field.marko");
