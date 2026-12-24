import { analyzeMetafile, build } from "esbuild";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import {
  copyMarkoBundleAssets,
  markoBundlePlugins,
} from "../../scripts/marko-esbuild.mts";

const thisDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(thisDir, "dist");
const isProd = process.env.NODE_ENV === "production";

await copyMarkoBundleAssets(distDir);
// The folder the tests write their projects in (see setup.test.ts), which has
// to exist for a window to open it.
fs.mkdirSync(path.join(thisDir, ".vscode-test/projects"), { recursive: true });

await build({
  bundle: true,
  minify: isProd,
  sourcesContent: false,
  absWorkingDir: thisDir,
  metafile: true,
  format: "cjs",
  outdir: "dist",
  platform: "node",
  target: ["node16"],
  sourcemap: "linked",
  entryPoints: [
    { in: "src/index.ts", out: "index" },
    { in: "src/server.ts", out: "server" },
    // Run by TypeScript for `.marko` files in inferred projects.
    { in: "src/content-mapper.ts", out: "content-mapper" },
    { in: "src/__tests__/index.ts", out: "__tests__/index" },
  ],
  external: [
    "vscode",
    "mocha",
    "mocha-snap",
    "fast-glob",
    "tsx",
    "@napi-rs/canvas",
    "browserslist",
  ],
  define: {
    "import.meta.url": "_importMetaUrl",
  },
  banner: {
    // The directive comes along so the banner does not displace the one
    // esbuild emits, which would drop the bundle out of strict mode.
    js: `"use strict";\nconst _importMetaUrl = require("url").pathToFileURL(__filename);`,
  },
  plugins: markoBundlePlugins,
}).then(async (result) => {
  if (isProd) {
    console.log(await analyzeMetafile(result.metafile));
  }
});
