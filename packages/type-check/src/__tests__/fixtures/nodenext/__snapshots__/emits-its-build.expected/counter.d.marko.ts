export type Input = Marko.ComponentInput<typeof import("./counter.component.js")>;
export interface Component extends Marko.ComponentOf<typeof import("./counter.component.js")> {
}
declare const _default: Marko.Template<import("./counter.component.js").Input, void> & {
    Component: typeof import("./counter.component.js");
};
export default _default;
