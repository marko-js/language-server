export type Input = {
    start: number;
};
/** @typedef {{ start: number }} Input */ /**
    * @extends {Marko.Component<Input>}
    */
export declare class Component extends Marko.Component<Input> {
    count: number;
    onCreate(/** @type {Input} */ input: Input): void;
    increment(): void;
}
declare const Input: Marko.Template<Input, void> & {
    Component: typeof Component;
};
export default Input;
