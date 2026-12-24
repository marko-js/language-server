export {
  getTemplatesChangedFile,
  signalTemplatesChanged,
} from "./content-mapper/fingerprint";
export {
  type DiagnosticDirective,
  DiagnosticDirectivePolicy,
  type DiagnosticDirectives,
  type MappedOutput,
  type MapperDiagnostic,
  SpanMapFeature,
  SpanMapKind,
  type SpanMapping,
  type TransformResult,
  type UnusedExpectDirectiveDiagnostic,
  type VirtualExtension,
} from "./content-mapper/protocol";
export { transform, type TransformOptions } from "./content-mapper/transform";
export * from "./extractors/html";
export * from "./extractors/script";
export * from "./extractors/style";
export * from "./parser";
export * as Project from "./project";
export { type Extracted } from "./util/extractor";
export { getStyleModuleSelectors } from "./util/find-style-selectors";
export { getExt } from "./util/get-ext";
export { getTemplateDeclaration } from "./util/get-template-declaration";
export { isDefinitionFile } from "./util/is-definition-file";
export { normalizePath } from "./util/normalize-path";
