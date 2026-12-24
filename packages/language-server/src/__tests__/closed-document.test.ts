import assert from "node:assert/strict";

import { spawn } from "child_process";
import path from "path";
import {
  createMessageConnection,
  StreamMessageReader,
  StreamMessageWriter,
} from "vscode-jsonrpc/node";
import { URI } from "vscode-uri";

// Clients can still ask about a document they just closed, or deleted.
describe("a request for a document the server does not have", () => {
  it("has no answer, not an error", async () => {
    const server = spawn(
      process.execPath,
      [path.join(__dirname, "../../bin.js"), "--stdio"],
      { stdio: ["pipe", "pipe", "ignore"] },
    );
    const connection = createMessageConnection(
      new StreamMessageReader(server.stdout),
      new StreamMessageWriter(server.stdin),
    );
    connection.listen();
    try {
      await connection.sendRequest("initialize", {
        processId: process.pid,
        rootUri: null,
        capabilities: {},
      });
      for (const uri of [
        URI.file(path.join(__dirname, "missing.marko")).toString(),
        "untitled:Untitled-1",
      ]) {
        const params = {
          textDocument: { uri },
          position: { line: 0, character: 0 },
        };
        for (const [method, expected] of [
          ["hover", null],
          ["definition", null],
          ["documentSymbol", null],
          ["documentColor", []],
        ] as const) {
          assert.deepEqual(
            await connection.sendRequest(`textDocument/${method}`, params),
            expected,
          );
        }
      }
    } finally {
      connection.dispose();
      server.kill();
    }
  });
});
