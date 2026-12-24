export interface Input {
  start: number;
}

export default class extends Marko.Component<Input, { count: number }> {
  onCreate(input: Input) {
    this.state = { count: input.start };
  }
  increment() {
    this.state.count++;
  }
}
