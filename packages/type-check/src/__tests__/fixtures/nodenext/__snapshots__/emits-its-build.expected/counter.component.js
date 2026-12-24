export default class extends Marko.Component {
    onCreate(input) {
        this.state = { count: input.start };
    }
    increment() {
        this.state.count++;
    }
}
