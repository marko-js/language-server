import cp from "child_process";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { promisify } from "util";

const exec = promisify(cp.exec);
const dir = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(dir, "dist/marko.vsix");
const workspacePkg = path.join(dir, "../../package.json");
const workspacePkgTmp = `${workspacePkg}.tmp`;

// We must rename the workspace package.json since vsce does not work with npm workspaces.
await fs.rename(workspacePkg, workspacePkgTmp);

try {
  // Every release of the workspace runs this, whether or not its version changed.
  // Open VSX stays on 3.x, which has TypeScript built in, until the TypeScript 7 extension is
  // published there. Then add back `&& ovsx publish --skip-duplicate $dist`.
  await exec(
    "vsce package -o $dist && vsce publish --skip-duplicate --packagePath $dist",
    { env: { ...process.env, dist } },
  );
} finally {
  await fs.rename(workspacePkgTmp, workspacePkg);
}
