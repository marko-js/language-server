export type Input = Marko.ComponentInput<typeof import("./split-local-input.component.js")>;
export interface Component extends Marko.ComponentOf<typeof import("./split-local-input.component.js")> {
}
declare const SplitLocalInput: Marko.Template<Input, void> & {
    Component: typeof import("./split-local-input.component.js");
};
export default SplitLocalInput;
