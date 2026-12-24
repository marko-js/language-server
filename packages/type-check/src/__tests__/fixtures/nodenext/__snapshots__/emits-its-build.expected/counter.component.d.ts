export interface Input {
    start: number;
}
export default class extends Marko.Component<Input, {
    count: number;
}> {
    onCreate(input: Input): void;
    increment(): void;
}
