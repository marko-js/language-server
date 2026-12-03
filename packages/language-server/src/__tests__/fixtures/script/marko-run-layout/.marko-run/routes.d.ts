// Stands for the file `@marko/run` generates: each layout's input.
import type * as $ from "@marko/run";
declare module "../+layout.marko" {
  interface Input extends $.LayoutInput<typeof import("../+layout.marko")> {}
}
declare module "../index.marko" {
  interface Input extends $.LayoutInput<typeof import("../index.marko")> {}
}
