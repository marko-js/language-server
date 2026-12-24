import assert from "assert";
import fs from "fs";
import snap from "mocha-snap";
import path from "path";
import timers from "timers/promises";
import vscode from "vscode";

import {
  getTestDoc,
  getTestEditor,
  relativeToTempDir,
  tempDir,
  updateTestDoc,
  writeTestFiles,
} from "./setup.test";

describe("definition", () => {
  it("tag name", async () => {
    // The tag is written before the page opens (and becomes the edited
    // document), so the page's directory finds it without waiting on a file
    // watcher's event.
    await writeTestFiles({
      "tag-name/components/example.marko": "<div/>",
    });
    await writeTestFiles({
      "tag-name/index.marko": "",
    });
    await snap.inline(
      () => definition("<example█/>"),
      `tag-name/components/example.marko`,
    );
  });

  it("follows a taglib import while the template stays open", async () => {
    const dir = path.join(tempDir, "imported");
    fs.mkdirSync(dir);
    fs.writeFileSync(
      path.join(dir, "marko.json"),
      '{"taglib-imports":["./extra.json"]}',
    );
    const setTag = (name: string) =>
      fs.writeFileSync(
        path.join(dir, "extra.json"),
        JSON.stringify({ "<example>": { template: "./" + name } }),
      );
    fs.writeFileSync(path.join(dir, "first.marko"), "<div/>");
    fs.writeFileSync(path.join(dir, "second.marko"), "<span/>");
    setTag("first.marko");
    await writeTestFiles({ "imported/index.marko": "" });
    assert.equal(
      await definition("<example█/>"),
      path.join("imported", "first.marko"),
    );
    setTag("second.marko");
    const expected = path.join("imported", "second.marko");
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline) {
      await timers.setTimeout(100);
      if ((await definition()) === expected) return;
    }
    assert.equal(await definition(), expected);
  });
});

async function definition(src?: string) {
  if (src !== undefined) await updateTestDoc(src);
  const [location] = await vscode.commands.executeCommand<
    vscode.LocationLink[]
  >(
    "vscode.executeDefinitionProvider",
    getTestDoc().uri,
    getTestEditor().selection.start,
  );
  return relativeToTempDir(location.targetUri.fsPath);
}
