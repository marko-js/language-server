// The process TypeScript runs for `.marko` files. Stdout is the protocol's,
// so console logging goes to stderr.
import { serve } from "./server";

console.log = console.info = console.warn;
serve(process.stdin, process.stdout);
