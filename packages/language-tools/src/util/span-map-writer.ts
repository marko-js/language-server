import {
  type DiagnosticDirective,
  DiagnosticDirectivePolicy,
  SpanMapFeature,
  SpanMapKind,
  type SpanMapping,
} from "../content-mapper/protocol";
import type { Range } from "../parser";

/** Generated text that leads into a mapped range. */
const leadChars = new Set(['"', "'", "`", "(", "[", "{", " ", "\n"]);
export const isSpace = (char: string) =>
  char === " " || char === "\n" || char === "\t" || char === "\r";

/** What a copy of one of several sources (eg a hoisted tag variable) serves. */
export const aliasFeatures =
  SpanMapFeature.Definition |
  SpanMapFeature.References |
  SpanMapFeature.DocumentHighlights |
  SpanMapFeature.Rename;

export interface MappedScript {
  text: string;
  mappings: SpanMapping[];
  /** The generated ranges whose problems TypeScript drops. */
  directives?: DiagnosticDirective[];
}

/**
 * Builds generated code and its span map (TypeScript's content mapper
 * format) in one pass, also mapping the punctuation around each copy.
 */
export class SpanMapWriter {
  #code: string;
  #features: SpanMapFeature;
  #text = "";
  #mappings: SpanMapping[] = [];
  #directives: DiagnosticDirective[] | undefined;
  /**
   * Text written since the last mapped range, where a lead in is looked for:
   * reading `#text` while it grows would make V8 flatten it on every copy.
   */
  #gap = "";
  /** The empty span to end the last copy with, unless a range follows it. */
  #cap: SpanMapping | undefined;
  /** Source ranges written as other text when copied, in source order. */
  replacements: (Range & { text: string })[] | undefined;

  constructor(code: string, features: SpanMapFeature) {
    this.#code = code;
    this.#features = features;
  }

  get length() {
    return this.#text.length;
  }

  write(str: string) {
    this.#text += str;
    this.#gap += str;
    return this;
  }

  /**
   * Copy source text, mapped verbatim. Of several ranges (one name declared
   * in each), the first is mapped: TypeScript maps to one source range.
   */
  copy(
    range: Range | Range[] | string | false | void | undefined | null,
    features?: SpanMapFeature,
  ) {
    if (!range) return this;
    if (typeof range === "string") return this.write(range);

    let rangeFeatures = features ?? this.#features;
    if (Array.isArray(range)) {
      if (!range.length) return this;
      range = range[0];
      rangeFeatures &= aliasFeatures;
    }

    if (this.replacements) {
      for (const replacement of this.replacements) {
        if (replacement.start >= range.start && replacement.end <= range.end) {
          this.#copyRange(range.start, replacement.start, rangeFeatures);
          this.write(replacement.text);
          range = { start: replacement.end, end: range.end };
        }
      }
    }

    this.#copyRange(range.start, range.end, rangeFeatures);
    return this;
  }

  /** Not a `token`: nothing before or after it is mapped to its ends. */
  #copyRange(
    start: number,
    end: number,
    rangeFeatures: SpanMapFeature,
    token = true,
  ) {
    const code = this.#code;
    start = Math.min(start, code.length);
    const length = Math.max(start, Math.min(code.length, end)) - start;
    const generatedStart = this.#text.length;
    this.#beforeRange(generatedStart, start, token);
    this.#mappings.push([
      generatedStart,
      length,
      start,
      length,
      SpanMapKind.Verbatim,
      rangeFeatures,
    ]);
    this.#text += code.slice(start, start + length);
    this.#gap = "";

    if (length && token) {
      this.#cap = [
        generatedStart + length,
        0,
        start + length,
        0,
        SpanMapKind.Verbatim,
        rangeFeatures,
      ];
    }
  }

  /**
   * Map the current (empty) position to a source range (eg a tag's name), so
   * that diagnostics starting there land on it. It serves no other feature.
   */
  anchor(range: Range | false | void | undefined | null) {
    if (!range) return this;
    const code = this.#code;
    const start = Math.min(range.start, code.length);
    const length = Math.max(start, Math.min(code.length, range.end)) - start;
    const generatedStart = this.#text.length;
    this.#beforeRange(generatedStart, start);
    this.#mappings.push([
      generatedStart,
      0,
      start,
      length,
      SpanMapKind.Atom,
      SpanMapFeature.None,
    ]);
    this.#gap = "";
    return this;
  }

  /**
   * Write `str`, another name for what a source range names (eg a template's
   * `default`), mapped whole: for hovers, and problems reported on it.
   */
  alias(range: Range, str: string, features = SpanMapFeature.Hover) {
    const code = this.#code;
    const start = Math.min(range.start, code.length);
    const length = Math.max(start, Math.min(code.length, range.end)) - start;
    const generatedStart = this.#text.length;
    this.#beforeRange(generatedStart, start);
    this.#mappings.push([
      generatedStart,
      str.length,
      start,
      length,
      SpanMapKind.Alias,
      features,
    ]);
    this.#text += str;
    this.#gap = "";
    return this;
  }

  /**
   * Write generated text, on a line of its own, whose problems are not the
   * user's (eg a parameter typed only by its context), which TypeScript drops.
   */
  ignore(str: string) {
    // By a comment, so that none counts for a `// @ts-expect-error` around it.
    return this.write(`// @ts-ignore\n${str}`);
  }

  /**
   * Drop the problems in what was generated from `start` on, as a comment
   * (`// @ts-ignore`) asks, or expect one there (`// @ts-expect-error`).
   * TypeScript takes no overlapping ranges.
   */
  suppress(comment: Range, start: number, expect: boolean) {
    const directive: DiagnosticDirective = [
      comment.start,
      comment.end - comment.start,
      start,
      this.#text.length,
      expect
        ? DiagnosticDirectivePolicy.Expect
        : DiagnosticDirectivePolicy.Ignore,
    ];
    if (expect) directive.push(0);
    (this.#directives ||= []).push(directive);
    return this;
  }

  /** Map the current (empty) generated position to an empty source range. */
  mark(sourceOffset: number, features: SpanMapFeature) {
    sourceOffset = Math.min(sourceOffset, this.#code.length);
    const generatedStart = this.#text.length;
    this.#beforeRange(generatedStart, sourceOffset, false);
    this.#mappings.push([
      generatedStart,
      0,
      sourceOffset,
      0,
      SpanMapKind.Verbatim,
      features,
    ]);
    this.#gap = "";
    return this;
  }

  /** Copy whitespace, which has a `feature` alone (eg to complete a name in). */
  space({ start, end }: Range, feature: SpanMapFeature) {
    this.#copyRange(start, end, feature, false);
    return this;
  }

  end(): MappedScript {
    this.#flushCap(-1);
    return {
      text: this.#text,
      mappings: this.#mappings,
      directives: this.#directives,
    };
  }

  #beforeRange(generatedStart: number, sourceStart: number, lead = true) {
    this.#flushCap(generatedStart);
    if (!lead) return;

    const leadLength = this.#leadLength(this.#gap);
    if (leadLength) {
      // Empty in the source too: TypeScript maps the rest of the lead in to
      // where this anchor ends, which has to be where the range starts.
      this.#mappings.push([
        generatedStart - leadLength,
        0,
        sourceStart,
        0,
        SpanMapKind.Atom,
        SpanMapFeature.None,
      ]);
    }
  }

  #leadLength(gap: string) {
    let leadLength = 0;
    while (
      leadLength < gap.length &&
      leadChars.has(gap[gap.length - leadLength - 1])
    ) {
      leadLength++;
    }
    return leadLength;
  }

  #flushCap(nextStart: number) {
    const cap = this.#cap;
    if (!cap) return;
    this.#cap = undefined;
    // TypeScript maps an empty range at the end of a span only when another
    // span starts there.
    if (cap[0] === nextStart) return;
    this.#mappings.push(cap);

    // A syntax error at the end of a copy is reported at the next token: map
    // that token there too, unless a lead in already maps it.
    const gap = this.#gap;
    let tokenOffset = 0;
    while (tokenOffset < gap.length && isSpace(gap[tokenOffset])) tokenOffset++;
    const tokenStart = cap[0] + tokenOffset;
    if (
      tokenOffset &&
      tokenOffset < gap.length &&
      (nextStart === -1 || tokenStart < nextStart - this.#leadLength(gap))
    ) {
      this.#mappings.push([
        tokenStart,
        0,
        cap[2],
        0,
        SpanMapKind.Atom,
        SpanMapFeature.None,
      ]);
    }
  }
}
