import fs from "fs";
import path from "path";
import timers from "timers/promises";
import vscode from "vscode";

import { onDidInstall } from "../index";
import { tempDir } from "./setup.test";

describe("install", () => {
  const modules = path.join(tempDir, "node_modules");
  before(async () => {
    fs.mkdirSync(modules);
    // For VS Code to watch the new folder.
    await timers.setTimeout(1000);
  });

  for (const file of [
    ".package-lock.json",
    ".modules.yaml",
    ".yarn-integrity",
    ".yarn-state.yml",
  ]) {
    it(`is noticed by ${file}`, async () => {
      let watcher: vscode.Disposable | undefined;
      try {
        await new Promise<void>((resolve) => {
          watcher = onDidInstall(resolve);
          fs.writeFileSync(path.join(modules, file), "");
        });
      } finally {
        watcher?.dispose();
      }
    });
  }
});
