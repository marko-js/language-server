export type Input = Record<string, unknown>;
/** @typedef {Record<string, unknown>} Input */
/**
    * @extends {Marko.Component<Input>}
    */
export declare class Component extends Marko.Component<Input> {
}
declare const _default: Marko.Template<Input, void> & {
    Component: typeof Component;
};
export default _default;
