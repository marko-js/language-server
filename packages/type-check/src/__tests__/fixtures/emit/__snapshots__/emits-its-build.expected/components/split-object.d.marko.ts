export type Input = Marko.ComponentInput<typeof import("./split-object.component.js")>;
export interface Component extends Marko.ComponentOf<typeof import("./split-object.component.js")> {
}
declare const SplitObject: Marko.Template<Input, void> & {
    Component: typeof import("./split-object.component.js");
};
export default SplitObject;
