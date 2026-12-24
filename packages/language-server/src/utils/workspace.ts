import type { Connection } from "vscode-languageserver";

let isInitialized = false;
const configChangeHandlers: Set<ConfigChangeHandler> = new Set();

export type ConfigChangeHandler = () => void;
export function onConfigChange(handler: ConfigChangeHandler) {
  configChangeHandlers.add(handler);
}

export function setup(connection: Connection) {
  connection.onDidChangeConfiguration(() => {
    if (isInitialized) {
      emitConfigChange();
    } else {
      isInitialized = true;
    }
  });
}

function emitConfigChange() {
  for (const handler of configChangeHandlers) {
    handler();
  }
}
