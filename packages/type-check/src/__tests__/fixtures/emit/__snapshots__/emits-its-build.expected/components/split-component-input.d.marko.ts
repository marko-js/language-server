export type Input = Marko.ComponentInput<typeof import("./split-component-input.component.js")>;
export interface Component extends Marko.ComponentOf<typeof import("./split-component-input.component.js")> {
}
declare const SplitComponentInput: Marko.Template<Input, void> & {
    Component: typeof import("./split-component-input.component.js");
};
export default SplitComponentInput;
