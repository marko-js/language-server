import {
  getLines,
  getLocation,
  getPosition,
  type Location,
  type Position,
  type Range,
} from "../parser";

/**
 * The minimal source an {@link Extractor} needs to maintain a source mapping,
 * which a Marko `Parsed` satisfies.
 */
export interface ExtractorSource {
  code: string;
  filename: string;
  positionAt(offset: number): Position;
  locationAt(range: Range): Location;
}

interface Token {
  generatedStart: number;
  sourceStart: number;
  length: number;
}

const emptyView = {
  offsetAt(_offset: number): undefined {
    return;
  },
  rangeAt(_start: number, _end: number): undefined {
    return;
  },
};

/**
 * Builds generated code (eg a template's HTML or CSS) with a source mapping
 * both ways. The script TypeScript reads is `SpanMapWriter`'s.
 */
export class Extractor {
  #parsed: ExtractorSource;
  #generated = "";
  #tokens: Token[] = [];
  constructor(parsed: ExtractorSource) {
    this.#parsed = parsed;
  }

  write(str: string) {
    this.#generated += str;
    return this;
  }

  copy(range: Range | string | false | void | undefined | null) {
    if (range) {
      if (typeof range === "string") {
        this.#generated += range;
      } else {
        const { code } = this.#parsed;
        const sourceStart = Math.min(range.start, code.length);
        const length =
          Math.max(sourceStart, Math.min(code.length, range.end)) - sourceStart;
        this.#tokens.push({
          generatedStart: this.#generated.length,
          sourceStart,
          length,
        });
        this.#generated += code.slice(sourceStart, sourceStart + length);
      }
    }

    return this;
  }

  end() {
    return new Extracted(this.#parsed, this.#generated, this.#tokens);
  }
}

export class Extracted {
  #generated: string;
  #tokens: Token[];
  #sourceToGenerated: SourceToGeneratedView | typeof emptyView | undefined;
  #generatedToSource: GeneratedToSourceView | typeof emptyView | undefined;
  #cachedGeneratedLines: number[] | undefined;
  constructor(
    public parsed: ExtractorSource,
    generated: string,
    tokens: Token[],
  ) {
    this.#generated = generated;
    this.#tokens = tokens;
  }

  get #generatedLines() {
    return (
      this.#cachedGeneratedLines ||
      (this.#cachedGeneratedLines = getLines(this.#generated))
    );
  }

  get #generatedToSourceView() {
    return (this.#generatedToSource ??= this.#tokens.length
      ? new GeneratedToSourceView(this.#tokens)
      : emptyView);
  }

  get #sourceToGeneratedView() {
    return (this.#sourceToGenerated ??= this.#tokens.length
      ? new SourceToGeneratedView(
          [...this.#tokens].sort(sortBySourceThenGenerated),
        )
      : emptyView);
  }

  sourceOffsetAt(generatedOffset: number): number | undefined {
    return this.#generatedToSourceView.offsetAt(generatedOffset);
  }

  sourcePositionAt(generatedOffset: number): Position | undefined {
    const sourceOffset = this.sourceOffsetAt(generatedOffset);
    if (sourceOffset !== undefined) return this.parsed.positionAt(sourceOffset);
  }

  sourceRangeAt(generatedStart: number, generatedEnd: number) {
    return this.#generatedToSourceView.rangeAt(generatedStart, generatedEnd);
  }

  sourceLocationAt(
    generatedStart: number,
    generatedEnd: number,
  ): Location | undefined {
    const sourceRange = this.sourceRangeAt(generatedStart, generatedEnd);
    if (sourceRange) {
      return this.parsed.locationAt(sourceRange);
    }
  }

  generatedOffsetAt(sourceOffset: number): number | undefined {
    return this.#sourceToGeneratedView.offsetAt(sourceOffset);
  }

  generatedPositionAt(sourceOffset: number): Position | undefined {
    const generatedOffset = this.generatedOffsetAt(sourceOffset);
    if (generatedOffset !== undefined) {
      return getPosition(this.#generatedLines, generatedOffset);
    }
  }

  generatedRangeAt(sourceStart: number, sourceEnd: number) {
    return this.#sourceToGeneratedView.rangeAt(sourceStart, sourceEnd);
  }

  generatedLocationAt(
    sourceStart: number,
    sourceEnd: number,
  ): Location | undefined {
    const generatedRange = this.generatedRangeAt(sourceStart, sourceEnd);
    if (generatedRange) {
      return getLocation(
        this.#generatedLines,
        generatedRange.start,
        generatedRange.end,
      );
    }
  }

  toString() {
    return this.#generated;
  }
}

/**
 * Acts as a view into our token list
 * array, providing methods to access the values.
 *
 * The view type is used to determine if we are
 * searching for a source or generated offset.
 *
 * The provided token array must be sorted by `inStart`.
 * Token ranges may overlap in the input space (eg the same source
 * range copied to multiple generated locations); lookups scan
 * backward through overlapping candidates using a prefix max of
 * token ends so every covered offset resolves.
 */
abstract class TokenView {
  #tokens: Token[];
  #last: number;
  #maxEnds: number[] | undefined;
  abstract inStart(token: Token): number;
  abstract outStart(token: Token): number;
  constructor(tokens: Token[]) {
    this.#tokens = tokens;
    this.#last = tokens.length - 1;
  }

  get #inMaxEnds() {
    if (this.#maxEnds) return this.#maxEnds;
    const tokens = this.#tokens;
    const maxEnds: number[] = new Array(tokens.length);
    let max = -1;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const end = this.inStart(token) + token.length;
      if (end > max) max = end;
      maxEnds[i] = max;
    }

    return (this.#maxEnds = maxEnds);
  }

  offsetAt(offset: number) {
    const token = this.#tokenAt(offset);
    if (token) {
      return this.outStart(token) + (offset - this.inStart(token));
    }
  }

  rangeAt(inStart: number, inEnd: number) {
    if (inStart >= inEnd) {
      return this.#pointAt(inStart);
    }

    const tokens = this.#tokens;
    const maxEnds = this.#inMaxEnds;
    let min = 0;
    let max = this.#last;

    if (maxEnds[max] <= inStart) return this.#pointAt(inStart);

    while (min < max) {
      const mid = (min + max) >> 1;

      if (maxEnds[mid] > inStart) {
        max = mid;
      } else {
        min = mid + 1;
      }
    }

    const startToken = tokens[max];
    const startTokenInStart = this.inStart(startToken);
    if (startTokenInStart >= inEnd) return this.#pointAt(inStart);

    max = this.#last;

    while (min < max) {
      const mid = (1 + min + max) >>> 1;

      if (this.inStart(tokens[mid]) < inEnd) {
        min = mid;
      } else {
        max = mid - 1;
      }
    }

    const endToken = tokens[min];
    const start =
      this.outStart(startToken) + Math.max(0, inStart - startTokenInStart);
    const end =
      this.outStart(endToken) +
      Math.min(endToken.length, inEnd - this.inStart(endToken));

    if (end < start) {
      return {
        start,
        end:
          this.outStart(startToken) +
          Math.min(startToken.length, inEnd - startTokenInStart),
      };
    }

    return { start, end };
  }

  #pointAt(offset: number) {
    const out = this.offsetAt(offset);
    if (out !== undefined) return { start: out, end: out };
  }

  #tokenAt(offset: number) {
    const tokens = this.#tokens;
    let min = 0;
    let max = this.#last;

    while (min < max) {
      const mid = (1 + min + max) >>> 1;

      if (this.inStart(tokens[mid]) <= offset) {
        min = mid;
      } else {
        max = mid - 1;
      }
    }

    const maxEnds = this.#inMaxEnds;

    for (let i = min; i >= 0 && maxEnds[i] >= offset; i--) {
      const token = tokens[i];
      const index = offset - this.inStart(token);
      if (index >= 0 && index <= token.length) {
        return token;
      }
    }
  }
}

class GeneratedToSourceView extends TokenView {
  inStart(token: Token) {
    return token.generatedStart;
  }

  outStart(token: Token) {
    return token.sourceStart;
  }
}

class SourceToGeneratedView extends TokenView {
  inStart(token: Token) {
    return token.sourceStart;
  }

  outStart(token: Token) {
    return token.generatedStart;
  }
}

function sortBySourceThenGenerated(a: Token, b: Token) {
  const delta = a.sourceStart - b.sourceStart;
  return delta === 0 ? b.generatedStart - a.generatedStart : delta;
}
