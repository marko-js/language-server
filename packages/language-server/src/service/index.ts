import {
  doChange,
  doChangeWatchedFiles,
  doClose,
  doOpen,
  get,
} from "../utils/text-documents";
export const documents = {
  get,
  doChange,
  doOpen,
  doClose,
  doChangeWatchedFiles,
};

import { createService } from "./create-service";
import HtmlPlugin from "./html";
import MarkoPlugin from "./marko";
import StylePlugin from "./style";

/**
 * Facade to all embedded plugins: css, html and our own. TypeScript features
 * come from TypeScript's own language server, through the content mapper.
 */
const service = createService([MarkoPlugin, StylePlugin, HtmlPlugin]);

export { service as default };
