// The wire format TypeScript 7 talks to a content mapper in (JSON-RPC over
// stdio): see https://github.com/microsoft/typescript-go/pull/4712.

export type PositionEncoding = "utf-8" | "utf-16";

export interface InitializeParams {
  positionEncodings: PositionEncoding[];
  locale?: string;
}

export interface InitializeResult {
  positionEncoding: PositionEncoding;
  diagnosticSource: string;
}

export interface OpenProjectParams {
  /** Absolute tsconfig path, or an empty string for a project without one. */
  configFileName: string;
  projectHandle: string;
  /** The `options` object from the tsconfig `contentMappers` entry. */
  options?: Record<string, unknown>;
  compilerOptions: Record<string, unknown>;
}

export interface OpenProjectResult {
  configIdentity?: string;
  watchedFiles?: string[];
  optionDiagnostics?: {
    path: (string | number)[];
    messageText: string;
    code: number;
  }[];
}

export interface TransformParams {
  fileName: string;
  content: string;
  projectHandle: string;
}

export type VirtualExtension =
  ".js" | ".jsx" | ".mjs" | ".cjs" | ".ts" | ".tsx" | ".mts" | ".cts" | ".json";

export interface MappedOutput {
  text: string;
  extension: VirtualExtension;
  mappings: SpanMapping[];
}

export interface TransformResult extends MappedOutput {
  diagnostics?: MapperDiagnostic[];
  diagnosticDirectives?: DiagnosticDirectives;
  supplemental?: MappedOutput[];
}

/** Where TypeScript drops (or expects) the problems it finds in the output. */
export interface DiagnosticDirectives {
  unusedExpectDirectiveDiagnostics: UnusedExpectDirectiveDiagnostic[];
  directives: DiagnosticDirective[];
}

/** What an `Expect` directive that nothing used reports. */
export interface UnusedExpectDirectiveDiagnostic {
  code: number;
  messageText: string;
}

export type DiagnosticDirective = [
  originalStart: number,
  originalLength: number,
  virtualStart: number,
  virtualEnd: number,
  policy: DiagnosticDirectivePolicy,
  unusedExpectDirectiveIndex?: number,
];

export enum DiagnosticDirectivePolicy {
  /** Drops the problems starting in the range (with no original range, generated code's). */
  Ignore = 0,
  /** Drops them too, but reports the directive where it found none. */
  Expect = 1,
}

export interface CloseProjectParams {
  projectHandle: string;
}

export interface MapperDiagnostic {
  messageText: string;
  start: number;
  length: number;
  code: number;
}

export type SpanMapping = [
  virtualStart: number,
  virtualLength: number,
  originalStart: number,
  originalLength: number,
  kind: SpanMapKind,
  features?: SpanMapFeature,
];

export enum SpanMapKind {
  /** Same length and text in both files. */
  Verbatim = 0,
  /** Maps as a whole; interior positions clamp to the ends. */
  Atom = 1,
  /** An atom whose original text names the same thing (used in messages). */
  Alias = 2,
}

/** Which TypeScript language service features may use a span. */
export enum SpanMapFeature {
  None = 0,
  Hover = 1 << 0,
  SignatureHelp = 1 << 1,
  Completion = 1 << 2,
  Definition = 1 << 3,
  TypeDefinition = 1 << 4,
  Implementation = 1 << 5,
  References = 1 << 6,
  DocumentHighlights = 1 << 7,
  Rename = 1 << 8,
  CallHierarchy = 1 << 9,
  CodeActions = 1 << 10,
  Formatting = 1 << 11,
  InlayHints = 1 << 12,
  SemanticTokens = 1 << 13,
  FoldingRanges = 1 << 14,
  SelectionRanges = 1 << 15,
  LinkedEditing = 1 << 16,
  AutoInsert = 1 << 17,
  DocumentSymbols = 1 << 18,
  CodeLens = 1 << 19,
  All = (1 << 20) - 1,
}
