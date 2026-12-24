#!/usr/bin/env node

import { Project } from "@marko/language-tools";
import { createRequire } from "module";
import path from "path";

import run from "./run";

const args = process.argv.slice(2);
// Read in any case, as `tsc` reads its options.
const names = args.map((arg) => arg.toLowerCase());

if (names.some((name) => /^--?(?:h|help|\?)$/.test(name))) {
  console.log(`Usage: mtc [project...] [tsc --build options]

Builds TypeScript projects with their .marko files (see the
"contentMappers" tsconfig option), then writes each template with its types
stripped next to the emitted JavaScript.

  project   A tsconfig.json or jsconfig.json, or a directory with one (or
            \`-p <project>\`), any number of them. Defaults to the nearest
            one from the current directory.

Requires TypeScript or tsrs 7.1 or later. If both are installed, mtc uses
tsrs. Any other option goes to \`tsc --build\`, eg
\`mtc --verbose --force\`.
\`--clean\` also removes the templates mtc wrote, and \`--dry\` writes none.

https://github.com/marko-js/language-server/tree/main/packages/type-check`);
} else if (
  // To `tsc --build`, `-v` is `--verbose`.
  names[0] === "-v" ||
  names.some((name) => /^--?version$/.test(name))
) {
  // Only first: after a project, `-v` is `tsc --build`'s `--verbose`.
  // The packages a build in the current directory uses.
  const require = createRequire(path.join(process.cwd(), "_.js"));
  const getVersion = (id: string, file: string = `${id}/package.json`) => {
    try {
      return `${id} v${require(file).version}`;
    } catch {
      return `${id} not installed`;
    }
  };
  console.log(
    [
      `@marko/type-check v${createRequire(__filename)("../package.json").version}`,
      getVersion("marko"),
      getVersion(
        "@marko/compiler",
        Project.resolveCompilerFile(process.cwd(), "package.json"),
      ),
      getVersion("typescript"),
      getVersion("tsrs"),
    ].join(", "),
  );
} else {
  run({ args }).then((code) => {
    process.exitCode = code;
  });
}
