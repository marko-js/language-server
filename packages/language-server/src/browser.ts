// The language server for a host without Node (eg a Web Worker): the
// services, and the seams it must fill (a compiler, a file system).
export { createService } from "./service/create-service";
export { default as MarkoPlugin } from "./service/marko";
export { default as StylePlugin } from "./service/style";
export type { Plugin } from "./service/types";
export { clearMarkoCacheForFile } from "./utils/file";
export { default as setupMessages } from "./utils/messages";
export * as documents from "./utils/text-documents";
export * as workspace from "./utils/workspace";
