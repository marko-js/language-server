// Shared esbuild pieces for the VS Code extension bundles, which embed the
// language server and the content mapper from source.
import type { Plugin } from "esbuild";
import fs from "fs/promises";
import { createRequire } from "module";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const packagesDir = path.join(here, "../packages");
const require = createRequire(import.meta.url);

// The bundled content mapper points TypeScript at the Marko internal types,
// which must sit next to the bundle.
export async function copyMarkoBundleAssets(distDir: string): Promise<void> {
  await fs.mkdir(distDir, { recursive: true });
  await Promise.all([
    fs.copyFile(
      path.join(packagesDir, "language-tools/marko.internal.d.ts"),
      path.join(distDir, "marko.internal.d.ts"),
    ),
    copyMarkoTypes(path.join(distDir, "types/node_modules")),
  ]);
}

/**
 * Marko's runtime types and the packages they import, for templates in a
 * project without `marko` installed: `<dir>/marko/index.d.ts` loads them.
 * The types of its core tags are copied to `<dir>/<specifier>` for each
 * specifier the bundled translator's tags name (eg
 * `@marko/runtime-tags/tags/let.d.marko`).
 */
async function copyMarkoTypes(dir: string) {
  const markoDir = path.dirname(require.resolve("marko/package.json"));
  const markoRequire = createRequire(markoDir + "/");
  const { taglibs } = markoRequire("./translator") as {
    taglibs: [string, Record<string, { types?: unknown } | undefined>][];
  };
  const tagTypes = taglibs.flatMap(([, taglib]) =>
    Object.values(taglib).flatMap((tag) =>
      typeof tag?.types === "string" ? [tag.types] : [],
    ),
  );
  const runtimeTagsDir = path.dirname(
    createRequire(markoDir + "/").resolve("@marko/runtime-tags/package.json"),
  );
  const csstypeDir = path.dirname(
    createRequire(runtimeTagsDir + "/").resolve("csstype/package.json"),
  );
  const packages: [string, string, string[]][] = [
    ["marko", markoDir, ["index.d.ts", "tags-html.d.ts"]],
    ["@marko/runtime-tags", runtimeTagsDir, ["index.d.ts", "tags-html.d.ts"]],
    ["csstype", csstypeDir, ["index.d.ts"]],
  ];
  await Promise.all([
    ...packages.map(async ([name, from, files]) => {
      const to = path.join(dir, name);
      await fs.mkdir(to, { recursive: true });
      await Promise.all([
        fs.writeFile(
          path.join(to, "package.json"),
          JSON.stringify({ name, types: "index.d.ts" }),
        ),
        ...files.map((file) =>
          fs.copyFile(path.join(from, file), path.join(to, file)),
        ),
      ]);
    }),
    ...tagTypes.map(async (specifier) => {
      const to = path.join(dir, specifier);
      await fs.mkdir(path.dirname(to), { recursive: true });
      await fs.copyFile(markoRequire.resolve(specifier), to);
    }),
  ]);
}

// esbuild plugins shared by the Marko bundles: resolve @marko/language-tools to
// its source and work around a few dependencies that don't bundle cleanly.
// (jsdom's sync-XHR worker, an asset esbuild can't bundle, is removed by the
// jsdom patch in patches/ instead.)
export const markoBundlePlugins: Plugin[] = [
  {
    name: "vscode-css-languageservice-fix",
    setup(build) {
      // alias vscode-css-languageservice to its esm version; the default is a
      // UMD definition that's incompatible with esbuild.
      const pkg = "vscode-css-languageservice/package.json";
      build.onResolve({ filter: /^vscode-css-languageservice$/ }, () => ({
        path: path.join(
          require.resolve(pkg),
          "..",
          require(pkg).module as string,
        ),
      }));
    },
  },
  {
    name: "marko-language-tools-fix",
    setup(build) {
      build.onResolve({ filter: /^@marko\/language-tools$/ }, () => ({
        path: path.join(packagesDir, "language-tools/src/index.ts"),
      }));
    },
  },
  {
    name: "prettier-optimize",
    setup(build) {
      // Keep the parsers Marko formatting embeds, and yaml, which prettier's
      // config loading imports to read `.prettierrc`, `.prettierrc.yaml|yml`
      // and `package.yaml`: without it those configs are lost.
      build.onLoad({ filter: /\/prettier\/plugins\/.*$/ }, async (args) => {
        if (
          !/\/(babel|estree|postcss|typescript|yaml)\.m?js$/.test(args.path)
        ) {
          return { contents: "", loader: "js" };
        }
      });
    },
  },
];
