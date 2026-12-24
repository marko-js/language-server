import type { Lookup, Project, Tag } from "@marko/compiler/project";
import type * as t from "@marko/compiler/types";
import fs from "fs";
import path from "path";
import { relativeImportPath } from "relative-import-path";

import { SpanMapFeature } from "../../content-mapper/protocol";
import {
  isControlFlowTag,
  type Node,
  NodeType,
  type Parsed,
  type Range,
  type Repeatable,
  type Repeated,
} from "../../parser";
import { getStyleModuleSelectors } from "../../util/find-style-selectors";
import { normalizePath } from "../../util/normalize-path";
import {
  aliasFeatures,
  isSpace,
  SpanMapWriter,
} from "../../util/span-map-writer";
import { writeStyleModule } from "../css-module";
import { ScriptLang } from "./script-lang";
import {
  crawlProgramScope,
  getBoundAttrRange,
  getHoistSources,
  getMutatedVars,
  getProgramBindings,
  hasHoists,
  isMutatedVar,
  type Mutation,
} from "./util/attach-scopes";
import { getComponentFilename } from "./util/get-component-filename";
import { getComponentName } from "./util/get-component-name";
import { getRuntimeAPI, RuntimeAPI } from "./util/get-runtime-api";
import { isTextOnlyScript } from "./util/is-text-only-script";
import getJSDocInputType from "./util/jsdoc-input-type";
import { ScriptParser } from "./util/script-parser";

const SEP_EMPTY = "";
const SEP_SPACE = " ";
const SEP_COMMA_SPACE = ", ";
const SEP_COMMA_NEW_LINE = ",\n";
const VAR_LOCAL_PREFIX = "__marko_internal_";
const VAR_SHARED_PREFIX = `Marko._.`;
const ATTR_UNNAMED = "value";
const REG_EXT = /(?<=[/\\][^/\\]+)\.[^.]+$/;
const REG_BLOCK = /\s*{/y;
const REG_NEW_LINE = /^|(\r?\n)/g;
const REG_ATTR_ARG_LITERAL = /(["'])((?:\\.|(?!\1)[^\\])*)\1\s*([,)])/y;
const REG_TAG_IMPORT = /^<([^>]+)>$/;
// Of a linked package, the declaration of one is imported.
const REG_TEMPLATE = /(?:\.d\.marko\.js|\.marko)$/;
const REG_TAG_IMPORT_CALL = /\bimport\(\s*(['"])<([^'">]+)>\1/g;
const REG_INPUT_TYPE = /\s*(interface|type)\s+Input\b/y;
const REG_OBJECT_PROPERTY = /^[_$a-z][_$a-z0-9]*$/i;
// Match https://www.typescriptlang.org/docs/handbook/triple-slash-directives.html#-reference-path- and https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html#ts-check
const REG_COMMENT_PRAGMA = /\/\/(?:\s*@ts-(?:no)?check\b|\/\s*<)/y;
// As TypeScript reads one, from after the comment's own `//`, `/*` or `<!--`.
const REG_COMMENT_DIRECTIVE = /[/*]*\s*@ts-(ignore|expect-error)\b/y;
const REG_LINE_OF_TEXT = /\S[^\n]*\n/;
const REG_TAG_NAME_IDENTIFIER = /^[A-Z][a-zA-Z0-9_$]*$/;
const IF_TAG_ALTERNATES = new WeakMap<IfTag, IfTagAlternates>();
const TAG_ID = new WeakMap<Node.Tag, number>();
const RENDER_VAR = new WeakMap<Node.Tag, string>();
const TEMPLATE_VAR = new WeakMap<Node.Tag, string>();
/**
 * Tags of a template in a `tags` dir (so Tags API) in a project with both
 * runtimes: their body is `content`, whatever their input declares.
 */
const TAGS_API_TAG = new WeakSet<Node.Tag>();
/** The tags of a discovered template, read from its module. */
const MODULE_TAG = new WeakSet<Node.Tag>();
const WROTE_COMMENT = new WeakSet<Node.Comment>();
const START_OF_FILE: Range = { start: 0, end: 0 };
// `Run.Context` is the type, which a route file has its own of. The module is only
// named for an incremental build to check the template again when route types
// change, and not by an import statement, which would attract the user's own.
const RUN_CONTEXT = `[Run.Context, typeof import("@marko/run")][0]`;

type ProcessedBody = {
  content: Repeatable<Node.ChildNode>;
  /** Whether `content` has code to write (a tag, placeholder or scriptlet). */
  hasCode: boolean;
  /**
   * The static attribute tags by repetition: the first of each name, then
   * the second of each repeated one, and so on.
   */
  staticAttrTags: undefined | Repeated<Repeated<Node.AttrTag>>;
  dynamicAttrTagParents: Repeatable<Node.ControlFlowTag>;
};
type IfTag = Node.ControlFlowTag & { nameText: "if" };
type IfTagAlternate = {
  condition: Range | undefined;
  node: Node.ControlFlowTag & {
    nameText: "else" | "else-if";
  };
};
type IfTagAlternates = Repeatable<IfTagAlternate>;
type AttrTagTree = {
  [x: string]: {
    tags: Node.AttrTag[];
    nested?: AttrTagTree;
  };
};

// TODO: Dedupe taglib completions with TS completions. (typescript project ignore taglib completions)
// TODO: special types for macro and tag tags.

// Later todos:
// TODO: completions within attr whitespace should not include quotes.
// TODO: handle top level attribute tags.
// TODO: css modules
// TODO: support #style directive with custom extension, eg `#style.less=""`.

// SUPER LATER TODOS:
// Have it self close tags by default if we detect it's input does not have a content.

/**
 * Iterate over the Marko CST and extract all the script content.
 */

export { ScriptLang };

/**
 * The TypeScript features the script serves; the Marko language server
 * formats, folds and outlines templates itself.
 */
export const scriptFeatures =
  SpanMapFeature.All &
  ~(
    SpanMapFeature.Formatting |
    SpanMapFeature.FoldingRanges |
    SpanMapFeature.SelectionRanges |
    SpanMapFeature.DocumentSymbols |
    SpanMapFeature.SemanticTokens |
    SpanMapFeature.LinkedEditing |
    SpanMapFeature.AutoInsert |
    SpanMapFeature.CodeLens
  );

/**
 * A bound attribute's name copied into its change handler's (eg
 * `valueChange`), for diagnostics alone: TypeScript must not rename it.
 */
const changeHandlerNameFeatures = SpanMapFeature.None;

/** The name a mutation assigns to. */
function getMutatedRange({ start, binding }: Mutation): Range {
  return { start, end: start + binding.name.length };
}

export interface ExtractScriptOptions {
  parsed: Parsed;
  project: Project;
  /**
   * What the template imports a file a tag of no known package names by (eg
   * `Project.getTagFileImport`), by default the file as named.
   */
  getTagFileImport?: (file: string) => string;
  scriptLang: ScriptLang;
  interop: boolean;
  /** Unmapped text the script starts with, eg type references. */
  header?: string;
  /**
   * Whether the project has `@marko/run`'s types: `$global` is their context,
   * and a template where either API can be used exports `"~api"` for them.
   */
  markoRun?: boolean;
  /** Whether TypeScript reads JavaScript, as it does unless this is `false`. */
  allowJs?: boolean;
}

/**
 * The TypeScript (or JSDoc typed JavaScript) checked in place of a template,
 * with its span map back to the template.
 */
export function extractScript(opts: ExtractScriptOptions) {
  return new ScriptExtractor(opts).end();
}

/** A discovered template's module, and the renderers derived from it. */
interface Module {
  name: string;
  /** The tag that first reads it, where a problem with its import maps. */
  tag: Range | undefined;
  renderer?: string;
  restAttrTagsRenderer?: string;
}

class ScriptExtractor {
  #code: string;
  #filename: string;
  #api: RuntimeAPI;
  /** Whether the last `#writeAttrs` left directives out. */
  #hasDirectives = false;
  #interop: boolean;
  #markoRun: boolean;
  #allowJs: boolean;
  #parsed: Parsed;
  #extractor: SpanMapWriter;
  #ast: ScriptParser;
  #read: Parsed["read"];
  #project: Project;
  #lookup: Lookup;
  #getTagFileImport: ExtractScriptOptions["getTagFileImport"];
  #scriptLang: ScriptLang;
  #mutations: Repeatable<Mutation>;
  /** Whether the template declares its `Input` itself. */
  #declaresInput = false;
  #tagId = 1;
  /**
   * The function returning each discovered template's module, by import, and
   * each renderer of one, by import and form (see `#writeTemplates`).
   */
  #modules = new Map<string, Module>();
  #rendererId = 1;
  #attrTagTrees = new WeakMap<Node.Tag, AttrTagTree | undefined>();
  #closeBrackets: number[] = [0];
  constructor(opts: ExtractScriptOptions) {
    const { parsed, project, scriptLang } = opts;
    const lookup = project.lookup(path.dirname(parsed.filename));
    if (lookup.error) throw new Error(lookup.error);
    this.#code = parsed.code;
    this.#filename = parsed.filename;
    this.#api = getRuntimeAPI(lookup, parsed);
    this.#interop = opts.interop;
    this.#markoRun = !!opts.markoRun;
    this.#allowJs = opts.allowJs !== false;
    this.#scriptLang = scriptLang;
    this.#parsed = parsed;
    this.#lookup = lookup;
    this.#project = project;
    this.#getTagFileImport = opts.getTagFileImport;
    this.#extractor = new SpanMapWriter(parsed.code, scriptFeatures);
    this.#extractor.replacements = this.#getTagImportCalls();
    if (opts.header) this.#extractor.write(opts.header);
    const importOffset = getImportInsertOffset(parsed);
    if (importOffset !== undefined) {
      // Where TypeScript adds an import to a template without one: the first
      // span past the header. The spaces keep it apart from its neighbours.
      this.#extractor
        .write(" ")
        .mark(importOffset, SpanMapFeature.CodeActions)
        .write(isLineBreakAt(parsed.code, importOffset) ? "\n" : " ");
    }
    this.#ast = new ScriptParser(parsed);
    this.#read = parsed.read.bind(parsed);
    this.#mutations = crawlProgramScope(this.#parsed, this.#ast);
    this.#writeProgram(parsed.program);
  }

  end() {
    return this.#extractor.end();
  }

  #writeProgram(program: Node.Program) {
    this.#writeCommentPragmas(program);

    const componentFileName =
      this.#api === RuntimeAPI.class
        ? getComponentFilename(this.#filename)
        : undefined;
    const inputType = this.#getInputType(program);
    let componentClassBody: Range | undefined;

    for (const node of program.static) {
      switch (node.type) {
        case NodeType.Class:
          this.#writeComments(node);
          componentClassBody = {
            start: node.start + "class".length,
            end: node.end,
          };
          break;
        case NodeType.Export: {
          this.#writeComments(node);
          this.#copyModule(node, node.end);
          this.#extractor.write("\n");
          break;
        }
        case NodeType.Import: {
          // Copied with its line break: TypeScript adds an import after the
          // line break following another.
          const end = node.end + lineBreakLength(this.#code, node.end);
          const lineBreak = end === node.end ? "\n" : "";
          this.#writeComments(node);
          this.#copyModule(node, end);
          this.#extractor.write(lineBreak);
          break;
        }
        case NodeType.Static: {
          let start = node.start + "static ".length;
          let end = node.end;
          this.#writeComments(node);

          if (this.#testAtIndex(REG_BLOCK, start)) {
            start = REG_BLOCK.lastIndex;
            end--;
          }

          // After a space: what follows the line break copied with an
          // import before it maps to the start of this line, not into it.
          this.#extractor.write(" ").copy({ start, end }).write("\n");
          break;
        }
      }
    }

    let typeParamsStr = "";
    let typeArgsStr = "";
    let jsDocTemplateTagsStr = "";
    const isExternalComponentFile =
      !componentClassBody && componentFileName !== undefined;
    // TypeScript imports a `.ts` file as `.js`, and a `.mts` as `.mjs`.
    const componentImport =
      isExternalComponentFile &&
      `"${relativeImportPath(this.#filename, componentFileName).replace(REG_EXT, (ext) => ext.replace("t", "j"))}"`;
    // TypeScript reports a component it cannot read once, at the template's
    // start, and not again for each use of a type from it.
    const isUntypedComponent =
      isExternalComponentFile && !this.#allowJs && isUntyped(componentFileName);
    const componentModule = isUntypedComponent
      ? "any"
      : `typeof import(${componentImport})`;

    if (inputType) {
      if (inputType.typeParameters) {
        let sep = SEP_EMPTY;
        typeParamsStr = typeArgsStr = "<";

        for (const param of inputType.typeParameters) {
          typeParamsStr +=
            sep +
            param.name +
            (param.constraint ? ` extends ${param.constraint}` : "") +
            (param.default ? ` = ${param.default}` : "");
          typeArgsStr += sep + param.name;
          sep = SEP_COMMA_SPACE;
        }

        typeParamsStr += ">";
        typeArgsStr += ">";

        if (this.#scriptLang === ScriptLang.js) {
          for (const param of inputType.typeParameters) {
            jsDocTemplateTagsStr += `\n* @template ${
              param.constraint ? `{${removeNewLines(param.constraint)}} ` : ""
            }${
              param.default
                ? `[${param.name} = ${removeNewLines(param.default)}]`
                : param.name
            }`;
          }
        }
      }
    } else {
      if (this.#scriptLang === ScriptLang.ts) {
        this.#extractor.write(
          isExternalComponentFile
            ? // A split component's input is its component's, by Marko's own
              // type for it: a declaration of the template names nothing else.
              `export type Input = Marko.ComponentInput<${componentModule}>;\n`
            : `export interface Input {}\n`,
        );
      } else {
        this.#extractor.write(
          `/** @typedef {Record<string, unknown>} Input */\n`,
        );
      }
    }

    // The type of the template's `component`.
    const componentType = `Component${typeArgsStr}`;
    // The type of the `Component` a Class API template's value has: its
    // class's, else Marko's, or a split component's file's.
    let componentValueType = "typeof Marko.Component";
    let componentValue = "Marko.Component";
    if (this.#api === RuntimeAPI.class) {
      if (isExternalComponentFile) {
        componentValueType = componentModule;
        componentValue = this.#getCastedType(componentValueType);
        if (this.#scriptLang === ScriptLang.ts) {
          if (isUntypedComponent) {
            this.#extractor
              .write(`export type Component${typeParamsStr} = any;\n`)
              .write(
                `${varShared("noop")}(${varShared("any")} as typeof import(`,
              )
              .anchor(START_OF_FILE)
              .write(`${componentImport}));\n`);
          } else if (typeArgsStr) {
            this.#extractor.write(
              `import type Component from ${componentImport};\nexport type { Component };\n`,
            );
          } else {
            // Its component file's (a class, or an object), by Marko's own
            // type for it.
            this.#extractor.write(
              `export interface Component extends Marko.ComponentOf<${componentModule}> {}\n`,
            );
          }
        } else {
          if (typeArgsStr) {
            this.#extractor.write(
              `/** @import Component from ${componentImport} */\n`,
            );
          } else {
            this.#extractor.write(
              `/** @typedef {Marko.ComponentOf<${componentModule}>} Component */\n`,
            );
          }
        }
      } else {
        const body = componentClassBody || " {}";
        if (componentClassBody || this.#scriptLang !== ScriptLang.ts) {
          componentValueType = "typeof Component";
          componentValue = "Component";
        }

        if (this.#scriptLang === ScriptLang.ts) {
          if (componentClassBody) {
            this.#extractor
              .write(
                `class Component${typeParamsStr} extends Marko.Component<Input${typeArgsStr}>`,
              )
              .copy(body)
              .write("\nexport { type Component }\n");
          } else {
            // A template with no class of its own: its component is Marko's,
            // which its type says in a line, as a declaration of it does.
            this.#extractor.write(
              `export type Component${typeParamsStr} = Marko.Component<Input${typeArgsStr}>;\n`,
            );
          }
        } else {
          this.#extractor.write(`/**${jsDocTemplateTagsStr}
    * @extends {Marko.Component<Input${typeArgsStr}>}
    */\n`);
          this.#extractor
            .write(`export class Component extends Marko.Component`)
            .copy(body)
            .write("\n");
        }
      }
    }

    const didReturn = !!getReturnTag(program);

    // A named binding gives auto-imports `MyButton`, not `MyButtonMarko`; it
    // is `Input` where the template declares one, so that its docs carry over.
    const componentName = getComponentName(this.#filename);
    const exportName = this.#declaresInput
      ? "Input"
      : componentName &&
          // What the code around it uses.
          componentName !== "Marko" &&
          componentName !== "Component" &&
          !this.#code.includes(componentName)
        ? componentName
        : undefined;

    // The template's value, typed from its code by the runtime's own types. Not
    // called (it reads what is declared after it); an arrow, for no `this`.
    this.#extractor
      .write(
        // After a `;` in JavaScript, so that the JSDoc before it (eg the
        // `Input` typedef) is not read as the template's too.
        `${this.#scriptLang === ScriptLang.ts ? "" : ";"}${
          exportName ? `const ${exportName}` : "export default "
        }`,
      )
      .anchor(START_OF_FILE);
    if (
      exportName &&
      !typeParamsStr &&
      !didReturn &&
      this.#scriptLang === ScriptLang.ts
    ) {
      // Typed as written, so that an `Input` alias is named in the template's
      // declaration and not printed resolved.
      this.#extractor.write(
        `: Marko.Template<Input, void>${
          this.#api === RuntimeAPI.class
            ? ` & { Component: ${componentValueType} }`
            : ""
        }`,
      );
    }
    this.#extractor.write(
      `${exportName ? " = " : ""}${varShared(typeParamsStr ? "templateOf" : "template")}(`,
    );
    if (this.#scriptLang === ScriptLang.ts) {
      this.#extractor.write(
        `${typeParamsStr}(input: Input${typeArgsStr}) => {\n`,
      );
    } else {
      this.#extractor.write(`/**${jsDocTemplateTagsStr}
* @param {Input${typeArgsStr}} input
*/
(input) => {\n`);
    }

    this.#extractor.write(`${
      this.#api === RuntimeAPI.class
        ? `\
  const component = ${this.#getCastedType(componentType)};
  const state = ${varShared("state")}(component);
  const out = ${this.#getCastedType("Marko.Out")};
`
        : ""
    }\
  const $signal = ${this.#getCastedType("AbortSignal")};
  const $global = ${this.#getCastedType(this.#markoRun ? RUN_CONTEXT : "Marko.Global")};\n`);

    const body = this.#processBody(program); // TODO: handle top level attribute tags.
    const bindings = getProgramBindings(program);

    if (bindings) {
      for (const binding of bindings.all) {
        this.#extractor
          .write("const ")
          .copy(
            binding.sources,
            binding.shorthand ? ~SpanMapFeature.Rename : undefined,
          )
          .write(
            ` = ${varShared("hoist")}(() => ${varLocal(`hoist__${binding.name}`)});\n`,
          );
      }
    }

    if (body?.content) {
      this.#writeChildren(body.content);

      if (bindings) {
        if (bindings.vars) {
          for (const binding of bindings.vars) {
            this.#extractor
              // Not mapped: one from a pattern is renamed as that is written.
              .write(
                `var ${varLocal(`hoist__${binding.name}`)} = ${binding.name};\n`,
              );
          }
        }

        if (bindings.hoists) {
          // Each name reports problems where the hoisted variable is declared,
          // and nothing else: the declaration has its own mapped copy.
          let sep = SEP_EMPTY;
          this.#extractor.write("var {");
          for (const binding of bindings.hoists) {
            this.#extractor
              .write(sep)
              .copy(binding.sources[0], SpanMapFeature.None)
              .write(`: ${varLocal(`hoist__${binding.name}`)}`);
            sep = SEP_COMMA_SPACE;
          }
          this.#extractor.write(
            `} = ${varShared("hoisted")}(${this.#getBodyHoistScopeExpression(program.body)!});\n`,
          );
        }
      }

      this.#endChildren();
    }

    this.#extractor.write(
      `${varShared("noop")}({ ${
        bindings
          ? bindings.all.map((binding) => binding.name).join(SEP_COMMA_SPACE) +
            SEP_COMMA_SPACE
          : ""
      }${this.#api === RuntimeAPI.class ? "component, state, out, " : ""}input, $global, $signal });\n`,
    );

    if (didReturn) {
      this.#extractor.write(`return ${varLocal("return")};\n`);
    }
    this.#extractor.write(
      this.#api === RuntimeAPI.class ? `}, ${componentValue});\n` : "});\n",
    );
    if (exportName) {
      this.#extractor.write(`export default ${exportName};\n`);
    }
    if (this.#interop && this.#markoRun) {
      // `@marko/run` types a layout's input by this, as the template's own
      // type can be read from that input.
      const apiVar = varLocal("api");
      this.#extractor.write(
        `const ${apiVar} = "${this.#api}";\nexport { ${apiVar} as "~api" };\n`,
      );
    }

    this.#writeTemplates();

    this.#writeComments(program);
  }

  /** Copies an import or export, with a tag it is from (`"<tag>"`) by its path. */
  #copyModule(node: Node.Import | Node.Export, end: number) {
    const parsed =
      node.type === NodeType.Import
        ? this.#ast.import(node)
        : this.#ast.export(node);
    const source = parsed && "source" in parsed && parsed.source;
    const match = source && REG_TAG_IMPORT.exec(source.value);
    const templatePath = match && this.#tagImport(match[1]);
    let { start } = node;
    if (templatePath) {
      this.#extractor
        .copy({ start, end: source.start! + 1 })
        .write(templatePath);
      start = source.end! - 1;
    }
    this.#extractor.copy({ start, end });
  }

  /**
   * The `<tag>` of each `import("<tag>")`, written as the tag's file where it
   * is copied: TypeScript resolves a specifier itself.
   */
  #getTagImportCalls() {
    let calls: SpanMapWriter["replacements"];
    if (this.#code.includes("import(")) {
      for (const match of this.#code.matchAll(REG_TAG_IMPORT_CALL)) {
        const text = this.#tagImport(match[2]);
        if (text) {
          const end = match.index + match[0].length - 1;
          (calls ||= []).push({
            start: end - match[2].length - 2,
            end,
            text,
          });
        }
      }
    }
    return calls;
  }

  #writeCommentPragmas(program: Node.Program) {
    const firstComments = program.static.length
      ? program.static[0].comments
      : program.body.length
        ? (program.body[0] as Node.Commentable).comments
        : program.comments;

    if (firstComments) {
      for (const comment of firstComments) {
        if (this.#testAtIndex(REG_COMMENT_PRAGMA, comment.start)) {
          WROTE_COMMENT.add(comment);
          this.#extractor.copy(comment).write("\n");
        }
      }
    }
  }

  /**
   * Applies a tag's `// @ts-ignore` or `// @ts-expect-error` to what was
   * generated for it from `start` on. TypeScript reads one written as a
   * comment for the next generated line, which is not the next one here.
   */
  #writeDirectives(tag: Node.Tag | Node.AttrTag, start: number) {
    let directive: { comment: Range; expect: boolean } | undefined;
    for (const comment of tag.comments || []) {
      REG_COMMENT_DIRECTIVE.lastIndex = comment.value.start;
      const match = REG_COMMENT_DIRECTIVE.exec(this.#code);
      if (
        match &&
        !WROTE_COMMENT.has(comment) &&
        this.#isAboveLineOf(comment, tag)
      ) {
        WROTE_COMMENT.add(comment);
        directive = { comment, expect: match[1] !== "ignore" };
      }
    }
    if (directive) {
      this.#extractor.suppress(directive.comment, start, directive.expect);
    }
  }

  /**
   * Whether a comment is right above the line a node starts on (or on it), as
   * a directive is for the next line: not above text on a line of its own.
   */
  #isAboveLineOf(
    comment: Range,
    { comments, start }: Node.Commentable & Range,
  ) {
    let between = "";
    let pos = comment.end;
    for (const other of comments!) {
      if (other.start >= pos) {
        between += this.#code.slice(pos, other.start);
        pos = other.end;
      }
    }
    return !REG_LINE_OF_TEXT.test(between + this.#code.slice(pos, start));
  }

  #writeComments(node: Node.Commentable & Range & { type: NodeType }) {
    if (node.comments) {
      // Applied by `#writeDirectives`.
      const skipDirectives =
        node.type === NodeType.Tag || node.type === NodeType.AttrTag;
      for (const comment of node.comments) {
        if (
          !WROTE_COMMENT.has(comment) &&
          !(
            this.#testAtIndex(REG_COMMENT_DIRECTIVE, comment.value.start) &&
            (skipDirectives || !this.#isAboveLineOf(comment, node))
          )
        ) {
          if (this.#code.charAt(comment.start + 1) === "/") {
            this.#extractor.write("//").copy(comment.value).write("\n");
          } else if (this.#code.charAt(comment.start + 1) === "!") {
            this.#extractor.write("/*");
            let startIndex = comment.value.start;
            // handle closing JS comments _within_ the HTML comment
            for (const { index } of this.#read(comment.value).matchAll(
              /\*\//g,
            )) {
              this.#extractor
                .copy({
                  start: startIndex,
                  end: (startIndex = comment.value.start + index + 1),
                })
                .write("\\");
            }
            this.#extractor.copy({ start: startIndex, end: comment.value.end });
            this.#extractor.write("*/");
          } else {
            this.#extractor.write("/*").copy(comment.value).write("*/");
          }
        }
      }
    }
  }

  #writeReturn(
    returned: Range | string | undefined,
    body: Node.ParentNode["body"],
  ) {
    const hasScope = this.#hasScopeExpression(body);
    if (!returned && !hasScope) {
      this.#extractor.write(`return ${varShared("voidReturn")};\n`);
      return;
    }

    if (this.#scriptLang === ScriptLang.ts) {
      this.#extractor.write(`return new (class MarkoReturn<Return = void> {\n`);

      if (hasScope) {
        this.#extractor.write(`readonly [${varShared("scope")}] = `);
        this.#writeScopeExpression(body);
        this.#extractor.write(";\n");
      }

      this.#extractor.write(`declare return: Return;
constructor(_?: Return) {}
})(\n`);
    } else {
      this.#extractor.write(`return new (/**
* @template [Return=void]
*/
class MarkoReturn {\n`);

      if (hasScope) {
        this.#extractor.write(`[${varShared("scope")}] = `);
        this.#writeScopeExpression(body);
        this.#extractor.write(";\n");
      }

      this.#extractor.write(`/** @type {Return} */
return;
/** @param {Return} [_] */
constructor(_) {}
})(\n`);
    }

    this.#extractor.copy(returned);
    this.#extractor.write(");\n");
  }

  #writeChildren(children: Node.ChildNode[], skipRenderId = false) {
    const last = children.length - 1;
    let returnTag: Node.Tag | undefined;
    let i = 0;
    this.#closeBrackets.push(0);

    while (i <= last) {
      const child = children[i++];
      switch (child.type) {
        case NodeType.Tag:
          switch (child.nameText) {
            case "return":
              returnTag = child;
              break;
            case "if": {
              // @ts-expect-error we know we are in an If Tag
              declare const child: IfTag;
              const alternates = IF_TAG_ALTERNATES.get(child);
              let didHoist = false;

              if (!skipRenderId) {
                didHoist = hasHoists(child);
                if (!didHoist && alternates) {
                  for (const { node } of alternates) {
                    if ((didHoist = hasHoists(node))) {
                      break;
                    }
                  }
                }

                if (didHoist) {
                  this.#extractor.write(
                    `const ${this.#getRenderVar(child, true)} = (() => {\n`,
                  );
                }
              }

              this.#writeComments(child);
              const ifStart = this.#extractor.length;
              this.#extractor.write("if (");
              this.#writeCondition(
                child,
                this.#getRangeWithoutTrailingComma(child.args?.value) ||
                  this.#getAttrValue(child, ATTR_UNNAMED),
              );
              // On its own line: the condition can end in a line comment.
              this.#extractor.write("\n) {\n");
              this.#writeDirectives(child, ifStart);

              const ifBody = this.#processBody(child);
              if (ifBody?.content) {
                this.#writeChildren(ifBody.content, true);

                if (this.#hasScopeExpression(child.body)) {
                  this.#extractor.write("return {\nscope: ");
                  this.#writeScopeExpression(child.body);
                  this.#extractor.write("\n};\n");
                }

                this.#endChildren();
              }

              let needsAlternate = true;
              if (alternates) {
                for (const { node, condition } of alternates) {
                  this.#writeComments(node);
                  const alternateStart = this.#extractor.length;

                  if (condition) {
                    this.#extractor
                      .write("\n} else if (\n")
                      .copy(condition)
                      .write("\n) {\n");
                  } else if (node.nameText === "else") {
                    needsAlternate = false;
                    this.#extractor.write("\n} else {\n");
                  } else {
                    this.#extractor.write("\n} else if (");
                    this.#writeCondition(node, undefined);
                    this.#extractor.write(") {\n");
                  }
                  this.#writeDirectives(node, alternateStart);

                  const alternateBody = this.#processBody(node);
                  if (alternateBody?.content) {
                    this.#writeChildren(alternateBody.content, true);

                    if (this.#hasScopeExpression(node.body)) {
                      this.#extractor.write("return {\nscope: ");
                      this.#writeScopeExpression(node.body);
                      this.#extractor.write("\n};\n");
                    }

                    this.#endChildren();
                  }
                }
              }

              if (needsAlternate && didHoist) {
                this.#extractor.write("\n} else {\nreturn undefined;\n}\n");
              } else {
                this.#extractor.write("\n}\n");
              }

              if (didHoist) {
                this.#extractor.write("\n})();\n");
              }

              break;
            }
            case "for": {
              const forStart = this.#extractor.length;
              if (hasHoists(child)) {
                this.#extractor.write(
                  `const ${this.#getRenderVar(child, true)} = `,
                );
              }

              this.#extractor
                .write(`${varShared(getForTagRuntime(this.#parsed, child))}(`)
                .anchor(child.name)
                .write("{\n");
              // Each attribute ends its line, as the input does.
              this.#extractor
                .write(this.#writeAttrs(child) ? "},\n" : "\n},\n")
                .copy(child.typeParams)
                .write("(\n");
              this.#writeComments(child);

              if (child.params) {
                this.#copyWithMutationsReplaced(child.params.value);
              }

              this.#extractor.write("\n) => {\n");
              this.#writeDirectives(child, forStart);

              const body = this.#processBody(child);

              if (body?.content) {
                this.#writeChildren(body.content);
              }

              this.#writeReturn(undefined, body?.content && child.body);

              if (body?.content) {
                this.#endChildren();
              }

              this.#extractor.write("});\n");

              break;
            }
            case "while": {
              this.#writeComments(child);
              const whileStart = this.#extractor.length;
              this.#extractor.write("while (\n");
              this.#writeCondition(
                child,
                this.#getRangeWithoutTrailingComma(child.args?.value),
              );
              this.#extractor.write("\n) {\n");
              this.#writeDirectives(child, whileStart);

              const body = this.#processBody(child);
              if (body?.content) {
                // The while tag is not available in the tags api and
                // so doesn't need to support hoisted vars or assignments.
                this.#writeChildren(body.content);
                this.#endChildren();
              }

              this.#extractor.write("\n}\n");
              break;
            }

            default:
              this.#writeTag(child);
              break;
          }
          break;
        case NodeType.Placeholder:
          this.#writePlaceholder(child);
          break;
        case NodeType.Scriptlet:
          this.#writeScriptlet(child);
          break;
      }
    }

    if (returnTag) {
      this.#extractor.write(
        `var ${varLocal("return")} = ${varShared("returnTag")}(`,
      );
      this.#writeTagInputObject(returnTag, this.#processBody(returnTag));
      this.#extractor.write(");\n");
    }

    return returnTag !== undefined;
  }

  /**
   * Each discovered template's module, and each renderer derived from one,
   * as a function: its import is written once, and TypeScript types it once.
   */
  #writeTemplates() {
    for (const [importPath, { name }] of this.#modules) {
      // Not mapped to its tag (`tag`), as TypeScript 7 hints TS7016 at every
      // mapped file in `node_modules` (microsoft/TypeScript#65350).
      this.#extractor.write(
        this.#scriptLang === ScriptLang.ts
          ? `declare function ${name}(): typeof import("${importPath}");\n`
          : `function ${name}() {\nreturn /** @type {typeof import("${importPath}")} */(${varShared("any")});\n}\n`,
      );
    }

    for (const module of this.#modules.values()) {
      if (module.renderer) {
        this.#writeRenderer(module.renderer, module.name, "renderer");
      }
      if (module.restAttrTagsRenderer) {
        this.#writeRenderer(
          module.restAttrTagsRenderer,
          module.name,
          "restAttrTagsRenderer",
        );
      }
    }
  }

  #writeRenderer(name: string, module: string, helper: string) {
    this.#extractor.write(
      `function ${name}(template = ${module}().default) {\nreturn ${varShared(helper)}(template._, ${varShared("actualInput")});\n}\n`,
    );
  }

  /** The function returning a discovered template's module, first read by `tag`. */
  #getModule(importPath: string, tag?: Node.Tag) {
    let module = this.#modules.get(importPath);
    if (!module) {
      module = {
        name: varLocal(`module_${this.#modules.size + 1}`),
        tag: tag?.name,
      };
      this.#modules.set(importPath, module);
    }
    return module.name;
  }

  /** The function returning a discovered template's renderer in a form. */
  #getRenderer(importPath: string, withRestAttrTags: boolean) {
    const module = this.#modules.get(importPath)!;
    return (module[withRestAttrTags ? "restAttrTagsRenderer" : "renderer"] ||=
      varLocal(`renderer_${this.#rendererId++}`));
  }

  #tagImport(name: string, tag = this.#lookup.get(name)) {
    if (!tag) return;
    const imported = this.#lookup.importFor(this.#filename, name, "type");
    // TypeScript ignores NODE_PATH. A translator may name a declaration
    // by a package which only that translator can import. The compiler names
    // what a linked package has by its path.
    if (
      this.#getTagFileImport &&
      (!tag.packageName || imported?.startsWith("."))
    ) {
      const file = resolveTagFile(tag);
      if (file) {
        const resolved = this.#getTagFileImport(file);
        if (resolved !== file)
          return relativeImportPath(this.#filename, normalizePath(resolved));
      }
    }
    return imported;
  }

  #writeTag(tag: Node.Tag) {
    const tagName = tag.nameText;
    const def = tagName ? this.#lookup.get(tagName) : undefined;
    const importPath = def && this.#tagImport(tagName!, def);
    const isHTML = !importPath && def && def.native;
    const start = this.#extractor.length;
    const needsHoist = hasHoists(tag);
    const mutatedVars = tag.var && !isHTML && getMutatedVars(tag);
    const body = this.#processBody(tag);
    let isTemplate = false;
    let renderVar: undefined | string;
    let templateVar: undefined | string;

    if (!def || importPath) {
      const isIdentifier = tagName && REG_TAG_NAME_IDENTIFIER.test(tagName);
      const isMarkoFile = importPath && REG_TEMPLATE.test(importPath);

      if (isMarkoFile && !isIdentifier) {
        // A discovered template: read where the tag uses it, from its
        // module's function (see `#writeTemplates`), which the helpers given
        // the template take in its place, so that the tag reads its
        // `default` once, in its call.
        isTemplate = true;
        templateVar = this.#getModule(importPath!, tag);
        TEMPLATE_VAR.set(tag, templateVar);
        MODULE_TAG.add(tag);
        if (this.#interop && (tag.params || tag.body || tag.close)) {
          const file = resolveTagFile(def!)!;
          // A built-in tag may name its declaration by package specifier.
          if (path.isAbsolute(file)) {
            const lookup = this.#project.lookup(path.dirname(file));
            if (lookup.forceAPI) TAGS_API_TAG.add(tag);
          }
        }
      } else if (isIdentifier || isMarkoFile || !importPath) {
        templateVar = this.#getTemplateVar(tag, true);
        // Content with params is the tag's own: rendered alone, it has none.
        const mayBeFallback = !tag.params && (body ? body.content : tag.close);
        this.#extractor.write(
          `const ${templateVar} = ${varShared(
            !mayBeFallback
              ? "given"
              : isIdentifier
                ? "namedOrContent"
                : "givenOrContent",
          )}(\n`,
        );

        if (isIdentifier) {
          if (importPath) {
            // The name is a local variable if one is declared, and otherwise
            // (typed `any`, and ignored) the discovered tag.
            this.#extractor
              .write(`${varShared("fallbackTemplate")}(\n`)
              .ignore(tagName)
              .write(",\n");
            if (isMarkoFile) {
              this.#writeTemplateExport(tag, this.#getModule(importPath, tag));
            } else {
              this.#extractor.write(varShared("any"));
            }
            this.#extractor.write(")");
          } else {
            this.#extractor.copy(tag.name);
          }
        } else {
          // Not an error for a tag that is not found: deliberately left to
          // Marko's compiler, when the template is built and in the editor.
          this.#writeDynamicTagName(tag);
        }

        this.#extractor.write(`\n)[${mayBeFallback && tag.args ? 1 : 0}];\n`);
      } else {
        templateVar = varShared("missingTag");
      }

      const attrTagTree = this.#getTagAttrTagTree(tag);
      if (attrTagTree) {
        this.#writeAttrTagTree(attrTagTree, templateVar);
        this.#extractor.write("\n");
      }
    }

    // The renderer's form (see `Marko._.Renderer`): with rest attribute tags
    // only for a tag that has them (and no arguments, which take its input).
    // Never a native tag's: it supports no attribute tags, which the compiler
    // reports.
    const withRestAttrTags = !!(
      body &&
      !isHTML &&
      !this.#getTagArgs(tag) &&
      hasRestAttrTags(body)
    );
    // A discovered template's tag calls its signature (`_`), unless its bodies
    // hoist or it has rest attribute tags, which take a renderer.
    const isDirect = isTemplate && !needsHoist && !withRestAttrTags;

    if (isHTML && tag.typeArgs) {
      // A native tag takes no type arguments: TypeScript reports them on a
      // call that takes none.
      this.#extractor.write("(() => {})").copy(tag.typeArgs).write("();\n");
    }

    if (needsHoist || tag.var) {
      renderVar = this.#getRenderVar(tag, true);

      if (tag.var) {
        this.#closeBrackets[this.#closeBrackets.length - 1]++;
        this.#extractor.write("{const ");

        if (tagName === "style") {
          // `<style/foo>` is a CSS module; type its var as an object of the
          // embedded stylesheet's class/id names.
          this.#extractor.copy(tag.var.value).write(" = ");
          this.#writeStyleModuleVar(tag);
          this.#extractor.write(";\n");
        } else if (isHTML) {
          this.#extractor
            .copy(tag.var.value)
            .write(` = ${varShared("el")}(${JSON.stringify(def.name)});\n`);
        } else {
          // Checked against its annotation, if any, which does not type the
          // tag's value: `<let/x=1 as T>` or `<let<T>/x=1>` does.
          this.#copyWithMutationsReplaced(tag.var.value);
          this.#extractor.write(
            ` = ${varShared("returned")}(() => ${renderVar});\n`,
          );
        }
      }

      if (needsHoist || !isHTML) {
        this.#extractor.write(`const ${renderVar} = `);
      }
    }

    if (isHTML) {
      this.#extractor
        // Its name is not mapped: TypeScript has nothing to say of it, and
        // Marko describes the tag.
        .write(
          `${varShared(needsHoist ? "renderNativeTagWithScope" : "renderNativeTag")}("${tagName}")(`,
        );
    } else if (isTemplate) {
      // Anchored as a dynamic tag's renderer is below.
      this.#extractor.anchor(tag.name);
      if (isDirect) {
        this.#writeTemplateExport(tag, templateVar!);
        this.#extractor.write("._").anchor(tag.name).copy(tag.typeArgs);
      } else if (tag.typeArgs) {
        // Derived where it is used, for the type arguments.
        this.#extractor.write(
          `${varShared(withRestAttrTags ? "restAttrTagsRenderer" : "renderer")}(`,
        );
        this.#writeTemplateExport(tag, templateVar!);
        this.#extractor
          .write("._")
          .copy(tag.typeArgs)
          .write(`, ${varShared("actualInput")})`)
          .anchor(tag.name);
      } else {
        this.#extractor.write(
          `${this.#getRenderer(importPath!, withRestAttrTags)}(`,
        );
        this.#writeTemplateExport(tag, templateVar!);
        this.#extractor.write(")").anchor(tag.name);
      }
      this.#extractor.write("(");
    } else if (templateVar) {
      // The renderer of what the tag names, chosen by its type (see
      // `Marko._.DynamicRenderer`).
      this.#extractor
        .anchor(tag.name)
        .write(
          `${varShared(withRestAttrTags ? "renderDynamicTagWithRestAttrTags" : "renderDynamicTag")}(`,
        );
      if (tag.typeArgs) {
        this.#extractor
          .write(`${varShared("signature")}(${templateVar})`)
          .copy(tag.typeArgs);
      } else {
        this.#extractor.write(templateVar);
        if (needsHoist || withRestAttrTags) {
          this.#extractor.write(
            `, ${varShared("signature")}(${templateVar}), ${varShared("actualInput")}`,
          );
        }
      }
      this.#extractor.anchor(tag.name).write(")(");
    } else {
      this.#extractor.write(varShared("missingTag"));
    }

    if (!isHTML && !isTemplate && !templateVar) {
      this.#extractor.write(
        withRestAttrTags ? `(${varShared("withRestAttrTags")})` : "()",
      );
      if (tag.typeArgs) this.#extractor.copy(tag.typeArgs);
      this.#extractor.write("()(");
    }

    // Marko 5's directives (eg `key`) on a tag in the Class API are typed
    // apart from its input; the Tags API has none.
    const hasDirectives = this.#writeTagInputObject(
      tag,
      body,
      withRestAttrTags,
      this.#api === RuntimeAPI.class,
      start,
    );

    this.#extractor.write(");\n");

    if (hasDirectives) {
      this.#extractor.write(`${varShared("directives")}({\n`);
      this.#writeAttrs(tag, 2);
      this.#extractor.write("});\n");
    }

    if (mutatedVars) {
      for (const binding of mutatedVars) {
        this.#extractor.write(
          `const ${varLocal(`change__${binding.name}`)} = ${varShared("change")}(${
            JSON.stringify(binding.name) +
            (binding.sourceName && binding.sourceName !== binding.name
              ? `, ${JSON.stringify(binding.sourceName)}`
              : "")
          }, `,
        );
        this.#extractor.write(
          binding.objectPath !== undefined
            ? `${varShared("returned")}(() => ${renderVar})${binding.objectPath}`
            : renderVar!,
        );
        this.#extractor.write(");\n");
        // Each assignment names the variable here, for renames and references.
        for (const mutation of this.#mutations || []) {
          if (mutation.binding === binding) {
            this.#extractor
              .write(mutation.shorthand ? "void {" : "void ")
              .copy([getMutatedRange(mutation)])
              .write(mutation.shorthand ? "};\n" : ";\n");
          }
        }
      }
    }
  }

  /** Types a `<style/foo>` CSS module var as an object of its class/id names. */
  #writeStyleModuleVar(tag: Node.Tag) {
    writeStyleModule(
      this.#extractor,
      getStyleModuleSelectors(this.#code, tag),
      varShared("any"),
      this.#scriptLang,
    );
  }

  #endChildren() {
    const pendingBrackets = this.#closeBrackets.pop();
    if (pendingBrackets) {
      this.#extractor.write("}".repeat(pendingBrackets));
    }
  }

  #writeDynamicTagName(tag: Node.ParentTag) {
    const dynamicTagNameExpression = this.#getDynamicTagExpression(tag);
    if (dynamicTagNameExpression) {
      this.#extractor.copy(dynamicTagNameExpression);
    } else {
      this.#extractor
        .write(`${varShared("interpolated")}\``)
        .copy(tag.name)
        .write("`");
    }
  }

  #writePlaceholder(placeholder: Node.Placeholder) {
    this.#writeComments(placeholder);
    // In brackets, TypeScript recovers from a placeholder that does not parse
    // (eg `a b`) within the array, where in parentheses it abandons the code
    // around it too.
    this.#extractor.write("[").copy(placeholder.value).write("];\n");
  }

  /**
   * Copies a tag's condition. A tag without one gets `undefined` at its name,
   * where TypeScript reports the condition it is missing as always falsy.
   */
  #writeCondition(tag: Node.Tag, condition: Range | undefined | false) {
    if (condition) {
      this.#extractor.copy(condition);
    } else {
      // The name is mapped inside the parentheses, so that an error on them
      // covers the whole name and not only where it starts.
      this.#extractor.write("(").anchor(tag.name).write("undefined)");
    }
  }

  #writeScriptlet(scriptlet: Node.Scriptlet) {
    this.#writeComments(scriptlet);
    this.#extractor.copy(scriptlet.value).write(";\n");
  }

  /**
   * Writes a tag's attributes as properties: all of them (`0`), all but
   * Marko 5's directives (`1`, which sets `#hasDirectives`), or those alone
   * (`2`).
   */
  #writeAttrs(tag: Node.ParentTag, directives: 0 | 1 | 2 = 0) {
    const onlyDirectives = directives === 2;
    let hasAttrs = false;
    let hasDirectives = false;
    if (tag.shorthandId && !onlyDirectives) {
      hasAttrs = true;
      this.#extractor
        .write(`id: ${varShared("interpolated")}\``)
        .copy({
          start: tag.shorthandId.start + 1,
          end: tag.shorthandId.end,
        })
        .write("`" + SEP_COMMA_NEW_LINE);
    }

    const mergedClassAttr = tag.shorthandClassNames
      ? this.#getMergeableClassAttr(tag.attrs)
      : undefined;

    if (tag.shorthandClassNames && !onlyDirectives) {
      let sep = SEP_EMPTY;
      hasAttrs = true;
      this.#extractor.write(
        mergedClassAttr
          ? `class: ${varShared("mergeClasses")}(${varShared("interpolated")}\``
          : `class: ${varShared("interpolated")}\``,
      );

      for (const shorthandClassName of tag.shorthandClassNames) {
        this.#extractor.write(sep).copy({
          start: shorthandClassName.start + 1,
          end: shorthandClassName.end,
        });
        sep = SEP_SPACE;
      }

      this.#extractor.write("`");

      if (mergedClassAttr) {
        this.#extractor.write(", (\n");
        this.#copyWithMutationsReplaced(mergedClassAttr.value.value);
        this.#extractor.write("\n))");
      }

      this.#extractor.write(SEP_COMMA_NEW_LINE);
    }

    if (tag.attrs) {
      for (const attr of tag.attrs) {
        if (attr === mergedClassAttr) continue;
        if (
          directives &&
          (attr.type === NodeType.AttrNamed &&
            isDirectiveName(this.#code, attr.name.start, attr.name.end)) !==
            onlyDirectives
        ) {
          hasDirectives = !onlyDirectives;
          continue;
        }

        hasAttrs = true;
        switch (attr.type) {
          case NodeType.AttrSpread:
            this.#extractor.anchor(attr.value).write(`...(\n`);
            this.#copyWithMutationsReplaced(attr.value);
            this.#extractor.write(`\n)`);
            break;
          case NodeType.AttrNamed: {
            const isDefault = isEmptyRange(attr.name);
            const value = attr.value;
            // As the translators read it, the Tags API has a modifier only on a
            // bound attribute (eg `value:parseInt:=n`, not `xml:space="…"`).
            const modifier =
              value?.type !== NodeType.AttrMethod &&
              (value?.bound || this.#api === RuntimeAPI.class)
                ? this.#getNamedAttrModifier(attr)
                : undefined;
            // This is printed before the object key so that we can use the
            // position of the default attribute even though there is no actual name in the source.
            const defaultMapPosition = isDefault ? attr.name : undefined;
            let name: string | Range = isDefault ? ATTR_UNNAMED : attr.name;
            // After a colon is an attribute modifier, where TypeScript would
            // offer every input property.
            const nameFeatures =
              !isDefault && this.#read(attr.name).includes(":")
                ? scriptFeatures & ~SpanMapFeature.Completion
                : undefined;

            if (modifier) {
              name = { start: attr.name.start, end: modifier.start - 1 };
            }

            // Bare where it can be: TypeScript suggests a name for a misspelled
            // one, and renames it, without the quotes only then.
            const quote =
              typeof name === "string" ||
              REG_OBJECT_PROPERTY.test(this.#read(name))
                ? ""
                : '"';

            if (value) {
              switch (value.type) {
                case NodeType.AttrMethod:
                  if (value.async) this.#extractor.write("async ");
                  this.#extractor
                    .write(quote)
                    .anchor(defaultMapPosition)
                    .copy(name, nameFeatures)
                    .write(quote)
                    .copy(value.typeParams);
                  this.#copyWithMutationsReplaced(value.params);
                  this.#copyWithMutationsReplaced(value.body);
                  break;
                case NodeType.AttrValue: {
                  const boundRange = value.bound && getBoundAttrRange(value);
                  this.#extractor
                    .write(quote)
                    .anchor(defaultMapPosition)
                    .copy(name, nameFeatures)
                    .write(`${quote}: `);
                  if (boundRange) {
                    this.#extractor.write("(\n");
                    if (!boundRange.member) {
                      // Should have bound to an identifier, so we inline a function to assign to it.
                      const valueLiteral = this.#read(boundRange.value);
                      this.#extractor
                        .copy(boundRange.value)
                        .write(" ")
                        .copy(boundRange.types)
                        .write(`\n)${SEP_COMMA_NEW_LINE}${quote}`)
                        .anchor(defaultMapPosition)
                        .copy(name, changeHandlerNameFeatures)
                        .write(`Change${quote}(\n`)
                        .ignore(`_${valueLiteral}`)
                        .write("\n) {\n");
                      if (isMutatedVar(tag.parent, valueLiteral)) {
                        // A problem with the assignment is reported from the
                        // start of its target, which is the variable's.
                        this.#extractor
                          .anchor(boundRange.value)
                          .write(varLocal(`change__${valueLiteral}.`));
                      }
                      this.#extractor
                        .copy(boundRange.value)
                        .write("= ")
                        .copy(modifier)
                        .write(`(_${valueLiteral});\n}`);
                    } else if (boundRange.member.computed) {
                      // we ensure the string "Change" is appended to the end of the expression.
                      this.#extractor
                        .copy(boundRange.value)
                        .copy({
                          start: boundRange.value.end,
                          end: boundRange.value.end + 1,
                        })
                        .copy(boundRange.member)
                        .copy({
                          start: boundRange.member.end,
                          end: boundRange.member.end + 1,
                        })
                        .copy(boundRange.types)
                        .write(`\n)${SEP_COMMA_NEW_LINE}${quote}`)
                        .anchor(defaultMapPosition)
                        .copy(name, changeHandlerNameFeatures)
                        .write(`Change${quote}: (\n`);

                      if (modifier) {
                        this.#extractor
                          .copy(boundRange.value)
                          .write("[`${\n")
                          .copy(boundRange.member)
                          .write("\n}Change`] && ((\n")
                          .ignore("_")
                          .write("\n)=>{\n")
                          .copy(boundRange.value)
                          .write("[`${\n")
                          .copy(boundRange.member)
                          .write("\n}Change`](")
                          .copy(modifier)
                          .write("(_));\n})");
                      } else {
                        this.#extractor
                          .copy(boundRange.value)
                          .write("[`${\n")
                          .copy(boundRange.member)
                          .write("\n}Change`]");
                      }

                      this.#extractor.write(")");
                    } else {
                      const memberRange = {
                        start: boundRange.value.start,
                        end: boundRange.member.end,
                      };
                      // If we match here then we bound to a static member expression.
                      this.#extractor
                        .copy(memberRange)
                        .copy(boundRange.types)
                        .write(`\n)${SEP_COMMA_NEW_LINE}${quote}`)
                        .anchor(defaultMapPosition)
                        .copy(name, changeHandlerNameFeatures)
                        .write(`Change${quote}: (\n`);

                      if (modifier) {
                        this.#extractor
                          .copy(memberRange)
                          .write("Change && ((\n")
                          .ignore("_")
                          .write("\n)=>{\n")
                          .copy(memberRange)
                          .write("Change(")
                          .copy(modifier)
                          .write("(_));\n})");
                      } else {
                        this.#extractor.copy(memberRange).write("Change");
                      }

                      this.#extractor.write(")");
                    }
                  } else {
                    // Unwrapped, so that TypeScript recovers from a value that
                    // does not parse (eg `#2`) within the property. The line
                    // break ends a trailing line comment.
                    // Signature help in a value without a call shows the generated
                    // one: leaving it out here would lose it for the user's calls.
                    this.#copyWithMutationsReplaced(value.value);
                    this.#extractor.write("\n");
                  }

                  break;
                }
              }
            } else if (attr.args) {
              this.#extractor
                .write(quote)
                .copy(name, nameFeatures)
                .write(`${quote}: `);

              if (
                this.#api === RuntimeAPI.class &&
                typeof name !== "string" &&
                this.#read(name).startsWith("on")
              ) {
                const stringLiteralFirstArgMatch = this.#execAtIndex(
                  REG_ATTR_ARG_LITERAL,
                  attr.args.value.start,
                );

                if (stringLiteralFirstArgMatch) {
                  const hasPartialArgs = stringLiteralFirstArgMatch[3] === ",";
                  const stringLiteralValue = stringLiteralFirstArgMatch[2];
                  const stringLiteralStart = stringLiteralFirstArgMatch.index;
                  const isValidProperty = REG_OBJECT_PROPERTY.test(
                    stringLiteralFirstArgMatch[2],
                  );

                  if (isValidProperty) {
                    const propertyNameStart = stringLiteralStart + 1;
                    this.#extractor.write("component.").copy({
                      start: propertyNameStart,
                      end: propertyNameStart + stringLiteralValue.length,
                    });
                  } else {
                    this.#extractor
                      .write(`component[`)
                      .copy({
                        start: stringLiteralStart,
                        end: stringLiteralStart + stringLiteralValue.length + 2,
                      })
                      .write("]");
                  }

                  if (hasPartialArgs) {
                    this.#extractor
                      .write(`.bind(component, `)
                      .copy({
                        start:
                          stringLiteralStart +
                          stringLiteralFirstArgMatch[0].length,
                        end: attr.args.value.end,
                      })
                      .write(")");
                  }
                } else {
                  this.#extractor
                    .write(`${varShared("bind")}(component, \n`)
                    .copy(attr.args.value)
                    .write("\n)");
                }
              } else {
                this.#extractor.copy(attr.args);
              }
            } else {
              this.#extractor
                .write(quote)
                .anchor(defaultMapPosition)
                .copy(name, nameFeatures)
                .write(`${quote}: ${modifier ? '""' : "true"}`);
            }
            break;
          }
        }

        this.#extractor.write(SEP_COMMA_NEW_LINE);
      }
    }

    if (directives === 1) this.#hasDirectives = hasDirectives;
    if (!onlyDirectives) this.#writeAttrGaps(tag, hasAttrs);
    return hasAttrs;
  }

  /**
   * The whitespace before each attribute and the open tag's end, where
   * TypeScript completes another. After the attributes, between anchors, so
   * that an error on the input as a whole is reported where it was without it.
   */
  #writeAttrGaps(tag: Node.ParentTag, hasAttrs: boolean) {
    const openTagEnd = getOpenTagEnd(this.#code, tag);
    let edge: Range | undefined;
    for (const { start: end } of [
      ...(tag.attrs || []),
      { start: openTagEnd },
    ]) {
      const start = skipSpacesBack(this.#code, end);
      // After a `=`, a value is missing.
      if (start === end || this.#code.charAt(start - 1) === "=") continue;
      if (!edge) {
        if (hasAttrs) {
          const end =
            tag.attrs?.[tag.attrs.length - 1].end ??
            skipSpacesBack(this.#code, openTagEnd);
          edge = { start: end, end };
        } else {
          this.#extractor.anchor((edge = tag.name));
        }
      }
      this.#extractor.space({ start, end }, SpanMapFeature.Completion);
    }
    // Apart from what follows, which starts with an anchor of its own.
    if (edge) this.#extractor.anchor(edge).write(" ");
  }

  /**
   * Writes an attribute tag's (or a control flow tag's) attribute tags into
   * its input. Without rest attribute tags each goes in the input itself,
   * which types and checks it; otherwise all of them are merged by
   * `attrTags`.
   */
  #writeAttrTags(body: ProcessedBody, owner: string) {
    const { staticAttrTags } = body;
    if (hasRestAttrTags(body)) {
      this.#extractor.write("...");
      this.#writeAttrTagsCall(body, owner);
      this.#extractor.write(SEP_COMMA_NEW_LINE);
    } else if (staticAttrTags) {
      this.#writeAttrTagProps(staticAttrTags[0]);
    }
  }

  /**
   * `attrTags(owner)([...groups])`, see `#writeAttrTagGroups`.
   */
  #writeAttrTagsCall(body: ProcessedBody, owner: string) {
    const { staticAttrTags, dynamicAttrTagParents } = body;
    if (
      !staticAttrTags &&
      dynamicAttrTagParents!.length === 1 &&
      dynamicAttrTagParents![0].nameText === "for"
    ) {
      // One group, already checked: a loop.
      this.#writeDynamicAttrTagParents(dynamicAttrTagParents!, owner, "");
      return;
    }

    this.#extractor.write(`${varShared("attrTags")}(${owner})([\n`);
    this.#writeAttrTagGroups(body, owner);
    this.#extractor.write("])");
  }

  /**
   * The groups of a body's attribute tags: the static ones (an object per
   * repetition, so that each has a name once; from the second, the rest
   * attribute tags, with `fromRepetition`, as the first is written in the
   * input itself), then each `<if>` chain, `<while>` and `<for>` (merged by
   * name, so their order does not matter), each followed by a comma.
   */
  #writeAttrTagGroups(
    { staticAttrTags, dynamicAttrTagParents }: ProcessedBody,
    owner: string,
    fromRepetition = 0,
  ) {
    if (staticAttrTags) {
      for (let i = fromRepetition; i < staticAttrTags.length; i++) {
        this.#extractor.write("{\n");
        this.#writeAttrTagProps(staticAttrTags[i]);
        this.#extractor.write(`}${SEP_COMMA_NEW_LINE}`);
      }
    }

    if (dynamicAttrTagParents) {
      this.#writeDynamicAttrTagParents(dynamicAttrTagParents, owner);
    }
  }

  /** Writes attribute tags as properties, each followed by a comma. */
  #writeAttrTagProps(attrTags: readonly Node.AttrTag[]) {
    for (const attrTag of attrTags) {
      // Quoted, not bare: the name is not copied, so its anchor has to fall
      // inside the key TypeScript reports a problem on.
      const start = this.#extractor.length;
      this.#extractor
        .write(`"`)
        .anchor(attrTag.name)
        .write(`${this.#getAttrTagName(attrTag)}": `);
      this.#writeTagInputObject(
        attrTag,
        this.#processBody(attrTag),
        false,
        false,
        start,
      );
      this.#extractor.write(SEP_COMMA_NEW_LINE);
    }
  }

  /**
   * Names the attribute tags only a tag's rest attribute tags give, so that
   * one it requires counts as given. After its attributes: Marko writes each
   * attribute tag after them (as nothing, if no `<if>` or `<for>` gives it),
   * so it replaces one a spread has.
   */
  #writeGivenAttrTags(
    tag: Node.ParentTag,
    inline: readonly Node.AttrTag[] | undefined,
  ) {
    const tree =
      tag.type === NodeType.Tag
        ? this.#getTagAttrTagTree(tag)
        : this.#getAttrTagTree(tag);
    let sep = `...${varShared("givenAttrTags")}(`;
    for (const name in tree) {
      if (!inline?.some((t) => tree[name].tags.includes(t))) {
        this.#extractor.write(`${sep}${JSON.stringify(name)}`);
        sep = SEP_COMMA_SPACE;
      }
    }
    if (sep === SEP_COMMA_SPACE) {
      this.#extractor.write(`)${SEP_COMMA_NEW_LINE}`);
    }
  }

  /**
   * An anchor at the first attribute tag in a control flow tag, so that an
   * error on its whole group is reported from it.
   */
  #anchorAttrTag(tag: Node.ControlFlowTag) {
    let first = getFirstAttrTag(tag);
    const alternates = IF_TAG_ALTERNATES.get(tag as IfTag);
    if (!first && alternates) {
      for (const { node } of alternates) {
        if ((first = getFirstAttrTag(node))) break;
      }
    }
    if (first) this.#extractor.anchor(first.name);
  }

  #writeDynamicAttrTagParents(
    dynamicAttrTagParents: readonly Node.ControlFlowTag[],
    owner: string,
    sep = SEP_COMMA_NEW_LINE,
  ) {
    for (const tag of dynamicAttrTagParents) {
      const start = this.#extractor.length;
      switch (tag.nameText) {
        case "if": {
          // @ts-expect-error we know we are in an If Tag
          declare const tag: IfTag;
          const alternates = IF_TAG_ALTERNATES.get(tag);
          const test =
            this.#getRangeWithoutTrailingComma(tag.args?.value) ||
            this.#getAttrValue(tag, ATTR_UNNAMED);
          this.#writeComments(tag);
          // An error on a whole group (which TypeScript does not elaborate
          // into a ternary) from its first attribute tag, not the condition.
          this.#extractor.write("((");
          if (test) this.#anchorAttrTag(tag);
          this.#extractor.write("\n");
          this.#writeCondition(tag, test);
          this.#extractor.write("\n) ? ");
          this.#writeDirectives(tag, start);

          this.#writeDynamicAttrTagBody(tag, owner);

          let needsAlternate = true;
          if (alternates) {
            for (const { node, condition } of alternates) {
              const alternateStart = this.#extractor.length;
              this.#writeComments(node);
              if (condition) {
                this.#extractor.write(": (\n").copy(condition).write("\n) ? ");
              } else if (node.nameText === "else") {
                needsAlternate = false;
                this.#extractor.write(": ");
              } else {
                this.#extractor.write(": ");
                this.#writeCondition(node, undefined);
                this.#extractor.write(" ? ");
              }
              this.#writeDirectives(node, alternateStart);

              this.#writeDynamicAttrTagBody(node, owner);
            }
          }

          if (needsAlternate) {
            this.#extractor.write(` : ${varShared("never")}`);
          }

          this.#extractor.write(")");
          break;
        }
        case "for": {
          // An error on the whole group maps from its first attribute tag,
          // one on its attributes from its name: by the anchor at the start.
          this.#anchorAttrTag(tag);
          this.#extractor
            .write(`${varShared(getForAttrTagRuntime(this.#parsed, tag))}(`)
            .write("{\n")
            .anchor(tag.name);
          this.#extractor.write(this.#writeAttrs(tag) ? "},\n" : "\n},\n");
          this.#writeComments(tag);
          this.#extractor
            .copy(tag.typeParams)
            .write("(\n")
            .copy(tag.params?.value)
            .write("\n) => ");
          this.#writeDirectives(tag, start);
          // Returned, which TypeScript does not check for unknown properties,
          // so always through `attrTags`.
          this.#writeDynamicAttrTagBody(tag, owner, true);
          this.#extractor.write(")");
          break;
        }
        case "while": {
          this.#writeComments(tag);
          this.#extractor.write("((");
          if (tag.args) this.#anchorAttrTag(tag);
          this.#extractor.write("\n");
          this.#writeCondition(
            tag,
            this.#getRangeWithoutTrailingComma(tag.args?.value),
          );
          this.#extractor.write("\n) ? ");
          this.#writeDirectives(tag, start);
          this.#writeDynamicAttrTagBody(tag, owner);
          this.#extractor.write(` : ${varShared("never")})`);
          break;
        }
      }

      this.#extractor.write(sep);
    }
  }

  /**
   * Writes a tag's input. With `withRestAttrTags`, its rest attribute tags go
   * in it as groups (keyed by `restAttrTags`), for its renderer to merge,
   * unless the tag has arguments (passed before its input object), which
   * merges them with `attrTags`.
   */
  #writeTagInputObject(
    tag: Node.ParentTag,
    body: ProcessedBody | undefined,
    withRestAttrTags?: boolean,
    apartDirectives?: boolean,
    start = this.#extractor.length,
  ) {
    if (!tag.params) this.#writeComments(tag);

    const args = this.#getTagArgs(tag);
    const restAttrTagsBody = withRestAttrTags ? body : undefined;
    let hasInput = false;
    let writeInputObj = true;

    if (args) {
      hasInput = true;
      this.#extractor.copy(args.value);

      if (
        body ||
        tag.params ||
        tag.attrs ||
        tag.shorthandId ||
        tag.shorthandClassNames
      ) {
        this.#extractor.write(
          this.#read(args.value).trim() ? ",\n{\n" : "\n{\n",
        );
      } else {
        writeInputObj = false;
      }
    } else {
      if (restAttrTagsBody) {
        // Anchored at the object's start, so that an error on the whole input
        // (eg a missing attribute tag) is reported there, not in a body.
        const inputStart = getInputStart(tag);
        this.#extractor.anchor(
          inputStart === undefined
            ? tag.name
            : { start: inputStart, end: inputStart },
        );
      }

      this.#extractor.write("{\n");

      if (tag.args) {
        hasInput = true;
        this.#extractor
          .write("[")
          .copy({
            start: tag.args.start,
            end: tag.args.start + 1,
          })
          .write('"value"')
          .copy({
            start: tag.args.end - 1,
            end: tag.args.end,
          })
          .write(`]: ${varShared("tuple")}(`)
          .copy(tag.args.value)
          .write(")")
          .write(",\n");
      }
    }

    if (writeInputObj && this.#writeAttrs(tag, apartDirectives ? 1 : 0)) {
      hasInput = true;
    }

    // Read before the tag's body, whose tags set their own.
    const hasDirectives =
      writeInputObj && apartDirectives && this.#hasDirectives;

    const isScript = isTextOnlyScript(tag);
    let hasBodyContent = false;

    if (isScript) {
      this.#writeDirectives(tag, start);
      this.#extractor.write(
        `async ${this.#api === RuntimeAPI.tags ? "value" : `[${varShared("never")}]`}(){`,
      );
      this.#copyWithMutationsReplaced({
        start: tag.body[0].start,
        end: tag.body[tag.body.length - 1].end,
      });
      // On its own line: the script can end in a line comment.
      this.#extractor.write(`\n}${SEP_COMMA_NEW_LINE}`);
    } else if (body) {
      // Up to its first attribute tag, or else its content.
      if (body.staticAttrTags || body.dynamicAttrTagParents) {
        this.#writeDirectives(tag, start);
      }

      if (!restAttrTagsBody) {
        hasInput = true;
        if (tag.type === NodeType.AttrTag && hasRestAttrTags(body)) {
          // Each name its groups give, as a tag's (see `#writeGivenAttrTags`).
          this.#writeGivenAttrTags(tag, undefined);
        }
        // A tag with arguments takes its attributes after them, which
        // `attrTags` cannot type: only its call checks its attribute tags.
        this.#writeAttrTags(
          body,
          args ? varShared("any") : this.#getAttrTagsOwner(tag),
        );
      } else if (body.staticAttrTags) {
        // The first of each name is the attribute itself (its iterator
        // yields the others), so it is written as one written once is.
        this.#writeAttrTagProps(body.staticAttrTags[0]);
      }
      hasBodyContent = body.content !== undefined;
    } else if (tag.close) {
      hasBodyContent = writeInputObj;
    }

    if (tag.params || hasBodyContent) {
      this.#extractor.write("[").anchor(tag.name);

      if (this.#interop) {
        const owner = tag.type === NodeType.AttrTag ? tag.owner! : tag;
        const templateVar = this.#getTemplateVar(owner);
        if (
          TAGS_API_TAG.has(owner) ||
          // Its input is after its arguments, where `contentFor` does not read.
          (this.#api === RuntimeAPI.tags && this.#getTagArgs(owner))
        ) {
          this.#extractor.write('"content"');
        } else if (templateVar) {
          this.#extractor.write(
            // A discovered template says its api; another tag's value's
            // key is read from its input (its attribute tag's, at its path).
            `${varShared("contentFor")}(${templateVar}${
              tag.type === NodeType.AttrTag && !MODULE_TAG.has(owner)
                ? `,${this.#getAttrTagPath(tag)}`
                : ""
            })`,
          );
        } else {
          this.#extractor.write(varShared("content"));
        }
      } else {
        this.#extractor.write('"content"');
      }

      this.#extractor.write("]: ");

      if (tag.params) {
        this.#extractor.write("(");
        this.#writeComments(tag);
        this.#extractor.copy(tag.typeParams).write("(\n");
        this.#copyWithMutationsReplaced(tag.params.value);
        this.#extractor.write("\n) => {\n");
      } else if (!body?.hasCode) {
        // Nothing to run (no content, or text alone): the body alone.
        this.#extractor.write(varShared("voidBody"));
      } else {
        // Run where the tag is (which TypeScript narrows its code in, as it
        // does an immediately called function's), returning the body.
        this.#extractor.write(`(() => {\n`);
      }

      if (tag.params || body?.hasCode) {
        let didReturn = false;
        this.#writeDirectives(tag, start);

        if (body?.content) {
          didReturn = this.#writeChildren(body.content);
        }

        const returned = didReturn ? varLocal("return") : undefined;
        if (tag.params) {
          this.#writeReturn(returned, tag.body);
        } else if (!returned && !this.#hasScopeExpression(tag.body)) {
          this.#extractor.write(`return ${varShared("voidBody")};\n`);
        } else {
          this.#extractor.write(`return () => {\n`);
          this.#writeReturn(returned, tag.body);
          this.#extractor.write("}\n");
        }

        if (body?.content) {
          this.#endChildren();
        }

        this.#extractor.write(tag.params ? "})" : "})()");
      }

      this.#extractor.write(SEP_COMMA_NEW_LINE);
    }

    if (tag.type === NodeType.AttrTag) {
      this.#extractor
        .write("[")
        .anchor(tag.name)
        .write(`Symbol.iterator]: ${varShared("any")}${SEP_COMMA_NEW_LINE}`);
    }

    if (restAttrTagsBody) {
      // Last, so that a message that prints the input shows what is written
      // on the tag first.
      // Its key reports at the tag's name, as a renderer that does not take
      // rest attribute tags would otherwise report nowhere in the template.
      this.#extractor
        .write("[")
        .anchor(tag.name)
        .write(`${varShared("restAttrTags")}]: [\n`);
      this.#writeAttrTagGroups(
        restAttrTagsBody,
        this.#getAttrTagsOwner(tag),
        1,
      );
      this.#extractor.write(`]${SEP_COMMA_NEW_LINE}`);
      // After everything else written (which a spread then prints after
      // them), and after the attributes, as Marko writes each attribute tag.
      this.#writeGivenAttrTags(tag, restAttrTagsBody.staticAttrTags?.[0]);
    }

    if (!hasInput) {
      this.#extractor.anchor(tag.name);
    }

    if (writeInputObj) {
      // What the input has ends its line (and an empty one is `{⏎}`).
      this.#extractor.write("}");
    }

    this.#writeDirectives(tag, start);
    return hasDirectives;
  }

  /**
   * A tag's template: its module's `default`, read by the tag's name (an
   * alias, for hovers only) so that TypeScript shows the template's docs.
   */
  #writeTemplateExport(tag: Node.Tag, module: string) {
    this.#extractor.write(`${module}().`);
    this.#extractor.alias(tag.name, "default");
  }

  /** A tag's arguments, when they are passed before its input object. */
  #getTagArgs(tag: Node.ParentTag) {
    return tag.args &&
      (this.#api === RuntimeAPI.tags || !!this.#getDynamicTagExpression(tag))
      ? tag.args
      : undefined;
  }

  #getCastedType(type: string) {
    return this.#scriptLang === ScriptLang.ts
      ? `${varShared("any")} as ${type}`
      : `/** @type {${type}} */(${varShared("any")})`;
  }

  #copyWithMutationsReplaced(range: Range) {
    const mutations = this.#mutations;
    if (!mutations) return this.#extractor.copy(range);

    const len = mutations.length;
    let curOffset = range.start;
    let minIndex = 0;

    do {
      let maxIndex = len;

      // Look for the next assignment that is greater than the current offset
      // using a binary search.
      while (minIndex < maxIndex) {
        const midIndex = (minIndex + maxIndex) >>> 1;

        if (mutations[midIndex].start >= curOffset) {
          maxIndex = midIndex;
        } else {
          minIndex = midIndex + 1;
        }
      }

      const mutation = maxIndex !== len && mutations[maxIndex];
      if (!mutation || mutation.start >= range.end) {
        // We didn't find any more mutations.
        this.#extractor.copy({
          start: curOffset,
          end: range.end,
        });
        return;
      }

      // Copy the content before the mutation.
      this.#extractor.copy({ start: curOffset, end: mutation.start });
      // After a space: TypeScript also maps the variable's first character to
      // the end of the copy before, where it would hover the change object.
      this.#extractor.write(
        `${mutation.shorthand ? ` ${mutation.binding.name}:` : ""} ${varLocal(`change__${mutation.binding.name}`)}.`,
      );

      const mutated = getMutatedRange(mutation);
      this.#extractor.copy(mutated, scriptFeatures & ~aliasFeatures);

      curOffset = mutated.end;
      minIndex = maxIndex + 1;
      // eslint-disable-next-line no-constant-condition
    } while (true);
  }

  #processBody(parent: Node.ParentNode): ProcessedBody | undefined {
    const { body } = parent;

    if (!body) return;

    const last = body.length - 1;
    let content: ProcessedBody["content"];
    let staticAttrTags: ProcessedBody["staticAttrTags"];
    let attrTagCounts: Map<string, number> | undefined;
    let dynamicAttrTagParents: ProcessedBody["dynamicAttrTagParents"];
    let hasCode = false;
    let i = 0;

    while (i <= last) {
      const child = body[i++];

      switch (child.type) {
        case NodeType.AttrTag: {
          if (staticAttrTags) {
            const repetition = attrTagCounts!.get(child.nameText) || 0;
            attrTagCounts!.set(child.nameText, repetition + 1);
            if (repetition < staticAttrTags.length) {
              staticAttrTags[repetition].push(child);
            } else {
              staticAttrTags.push([child]);
            }
          } else {
            staticAttrTags = [[child]];
            attrTagCounts = new Map([[child.nameText, 1]]);
          }

          break;
        }
        case NodeType.Tag: {
          let hasDynamicAttrTags = false;

          switch (child.nameText) {
            case "for":
            case "while":
              hasDynamicAttrTags ||= child.hasAttrTags;
              break;
            case "if": {
              // If tags are special, here we group them with their related else-if and else tags.
              let alternates: IfTagAlternates;
              hasDynamicAttrTags ||= child.hasAttrTags;
              loop: while (i <= last) {
                const nextChild = body[i++];
                switch (nextChild.type) {
                  case NodeType.Text:
                    // Ignore empty text nodes.
                    if (this.#isEmptyText(nextChild)) {
                      continue loop;
                    } else {
                      break;
                    }
                  case NodeType.Tag:
                    switch (nextChild.nameText) {
                      case "else-if": {
                        const alternate: IfTagAlternate = {
                          condition:
                            this.#getRangeWithoutTrailingComma(
                              nextChild.args?.value,
                            ) || this.#getAttrValue(nextChild, ATTR_UNNAMED),
                          node: nextChild as IfTagAlternate["node"],
                        };

                        hasDynamicAttrTags ||= nextChild.hasAttrTags;

                        if (alternates) {
                          alternates.push(alternate);
                        } else {
                          alternates = [alternate];
                        }

                        continue loop;
                      }
                      case "else": {
                        const alternate: IfTagAlternate = {
                          condition: this.#getAttrValue(nextChild, "if"),
                          node: nextChild as IfTagAlternate["node"],
                        };

                        hasDynamicAttrTags ||= nextChild.hasAttrTags;

                        if (alternates) {
                          alternates.push(alternate);
                        } else {
                          alternates = [alternate];
                        }

                        if (alternate.condition) {
                          continue loop;
                        } else {
                          break loop;
                        }
                      }
                    }

                    break;
                }

                i--;
                break;
              }

              IF_TAG_ALTERNATES.set(child as IfTag, alternates);
            }
          }

          if (hasDynamicAttrTags) {
            // @ts-expect-error we know we matched a control flow tag above.
            declare const child: Node.ControlFlowTag;
            if (dynamicAttrTagParents) {
              dynamicAttrTagParents.push(child);
            } else {
              dynamicAttrTagParents = [child];
            }
          } else {
            hasCode = true;
            if (content) {
              content.push(child);
            } else {
              content = [child];
            }
          }

          break;
        }
        case NodeType.Text: {
          // Only include text nodes if they have content.
          if (!this.#isEmptyText(child)) {
            if (content) {
              content.push(child);
            } else {
              content = [child];
            }
          }

          break;
        }

        default:
          hasCode ||=
            child.type === NodeType.Placeholder ||
            child.type === NodeType.Scriptlet;
          if (content) {
            content.push(child);
          } else {
            content = [child];
          }
          break;
      }
    }

    if (content || staticAttrTags || dynamicAttrTagParents) {
      return { content, hasCode, staticAttrTags, dynamicAttrTagParents };
    }
  }

  /**
   * A control flow tag's attribute tags, after its other content (as a
   * loop's arrow body, `isFor`, or in a function called once): an object
   * (which TypeScript keeps normalized with the other branches of an
   * `<if>`, as merging by name needs); or, with rest attribute tags or where
   * it is returned (which TypeScript does not check for unknown
   * properties), merged by `#writeAttrTagsCall`.
   */
  #writeDynamicAttrTagBody(
    tag: Node.ControlFlowTag,
    owner: string,
    isFor?: boolean,
  ) {
    const body = this.#processBody(tag);
    if (body?.content) {
      this.#extractor.write(isFor ? "{\n" : "(() => {\n");
      this.#writeChildren(body.content);
      this.#extractor.write("return ");
    }

    if (!body?.staticAttrTags && !body?.dynamicAttrTagParents) {
      // A branch that gives nothing: not `{}`, which would absorb a branch a
      // function returns (`cond ? (() => …)() : {}` is typed `{}`).
      this.#extractor.write(
        isFor ? (body?.content ? "{}" : "({})") : varShared("never"),
      );
    } else if (!isFor && !body.content) {
      this.#extractor.write("{\n");
      this.#writeAttrTags(body, owner);
      this.#extractor.write("}");
    } else {
      this.#writeAttrTagsCall(body, owner);
    }

    if (body?.content) {
      this.#endChildren();
      this.#extractor.write(isFor ? ";\n}" : ";\n})()");
    }
  }

  #getAttrValue(tag: Node.ParentTag, name: string) {
    if (tag.attrs) {
      for (const attr of tag.attrs) {
        if (
          isValueAttribute(attr) &&
          (this.#read(attr.name) || ATTR_UNNAMED) === name
        ) {
          return attr.value.value;
        }
      }
    }
  }

  #getRangeWithoutTrailingComma(range: Range | undefined) {
    if (!range) return undefined;

    const { start } = range;
    let end = range.end - 1;

    while (end >= start) {
      if (isWhitespaceCode(this.#code.charCodeAt(end))) {
        // Skip to the last non whitespace character.
        end--;
      } else if (this.#code.charAt(end) === ",") {
        // If we find a comma then we can return the range without the trailing comma.
        return { start, end };
      } else {
        break;
      }
    }

    return range;
  }

  #isEmptyText(text: Node.Text) {
    let pos = text.start;

    while (pos < text.end) {
      if (!isWhitespaceCode(this.#code.charCodeAt(pos))) {
        return false;
      }

      pos++;
    }

    return true;
  }

  #getInputType(program: Node.Program) {
    return this.#scriptLang === ScriptLang.ts
      ? this.#getTSInputType(program)
      : this.#getJSDocInputType(program);
  }

  #getTSInputType(program: Node.Program) {
    for (const node of program.static) {
      if (node.type === NodeType.Export) {
        if (this.#testAtIndex(REG_INPUT_TYPE, node.start + "export ".length)) {
          this.#declaresInput = true;
          const exported = this.#ast.export(node) as
            undefined | t.ExportNamedDeclaration;
          const inputType = exported?.declaration as
            | t.TSInterfaceDeclaration
            | t.TSTypeAliasDeclaration
            | null
            | undefined;

          return {
            typeParameters: inputType?.typeParameters?.params.map((param) => {
              return {
                name: param.name,
                constraint: param.constraint
                  ? this.#read(param.constraint as Range)
                  : undefined,
                default: param.default
                  ? this.#read(param.default as Range)
                  : undefined,
              };
            }),
          };
        }
      } else if (node.type === NodeType.Import) {
        // A type imported into the module scope, eg `import { Input }` or
        // `import type { Input }` (also covers default/aliased imports).
        const imported = this.#ast.import(node);
        if (imported) {
          for (const specifier of imported.specifiers) {
            if (specifier.local.name === "Input") {
              return { typeParameters: undefined };
            }
          }
        }
      }
    }
  }

  #getJSDocInputType(program: Node.Program) {
    return (
      this.#getJSDocInputTypeFromNodes(program.static) ||
      this.#getJSDocInputTypeFromNodes(program.body) ||
      this.#getJSDocInputTypeFromNode(program)
    );
  }

  #getJSDocInputTypeFromNodes(nodes: Node.AnyNode[]) {
    for (const node of nodes) {
      const info = this.#getJSDocInputTypeFromNode(node);
      if (info) return info;
    }
  }

  #getJSDocInputTypeFromNode(node: Node.AnyNode) {
    const comments = (node as Node.Commentable).comments;
    if (comments) {
      for (const comment of comments) {
        if (this.#code.charAt(comment.start + 1) === "*") {
          const type = getJSDocInputType(this.#read(comment));
          if (type) {
            this.#declaresInput = true;
            WROTE_COMMENT.add(comment);
            this.#extractor.write("/*").copy(comment.value).write("*/");
            return type;
          }
        }
      }
    }
  }

  #getDynamicTagExpression(tag: Node.ParentTag) {
    if (
      tag.name.expressions.length === 1 &&
      isEmptyRange(tag.name.quasis[0]) &&
      isEmptyRange(tag.name.quasis[1])
    ) {
      return tag.name.expressions[0].value;
    }
  }

  #getRenderVar(tag: Node.Tag, declared: true): string;
  #getRenderVar(tag: Node.Tag): string | undefined;
  #getRenderVar(tag: Node.Tag, declared = false) {
    let id = RENDER_VAR.get(tag);
    if (!id && declared) {
      RENDER_VAR.set(tag, (id = varLocal("rendered_" + this.#getTagId(tag))));
    }

    return id;
  }

  #getTemplateVar(tag: Node.Tag, declared: true): string;
  #getTemplateVar(tag: Node.Tag): string | undefined;
  #getTemplateVar(tag: Node.Tag, declared = false) {
    let id = TEMPLATE_VAR.get(tag);
    if (!id && declared) {
      TEMPLATE_VAR.set(tag, (id = varLocal("tag_" + this.#getTagId(tag))));
    }

    return id;
  }

  #getTagId(tag: Node.Tag) {
    let id = TAG_ID.get(tag);
    if (id === undefined) {
      id = this.#tagId++;
      TAG_ID.set(tag, id);
    }

    return id;
  }

  #hasScopeExpression(body: Node.ParentNode["body"]) {
    return !!(getHoistSources(body) || this.#getBodyHoistScopeExpression(body));
  }

  #writeScopeExpression(body: Node.ParentNode["body"]) {
    const sources = getHoistSources(body);
    const hoists = this.#getBodyHoistScopeExpression(body);

    if (!sources) {
      if (hoists) this.#extractor.write(hoists);
      return;
    }

    this.#extractor.write(`{ ${hoists ? `...${hoists}, ` : ""}`);

    // Not mapped, or as `{ x }`: TypeScript renames either one in its own way,
    // and renames nothing where two copies of a name would become two texts.
    let sep = SEP_EMPTY;
    for (const { name } of sources) {
      this.#extractor.write(`${sep}${name}: ${name}`);
      sep = SEP_COMMA_SPACE;
    }

    this.#extractor.write(" }");
  }

  #getBodyHoistScopeExpression(body: Node.ParentNode["body"]) {
    let hoistVars: Repeated<string> | undefined;
    if (body) {
      for (const child of body) {
        if (child.type === NodeType.Tag) {
          const renderVar = this.#getRenderVar(child);
          if (renderVar && (!child.var || hasHoists(child))) {
            if (hoistVars) {
              hoistVars.push(renderVar);
            } else {
              hoistVars = [renderVar];
            }
          }
        }
      }
    }

    if (hoistVars) {
      if (hoistVars.length === 1) {
        return `${varShared("readScope")}(${hoistVars[0]})`;
      }

      return `${varShared("readScopes")}({ ${hoistVars.join(SEP_COMMA_SPACE)} })`;
    }
  }

  #getNamedAttrModifier(attr: Node.AttrNamed) {
    const start = attr.name.start;
    const end = attr.name.end;
    for (let i = end - 1; i-- > start;) {
      if (this.#code.charAt(i) === ":") return { start: i + 1, end };
    }
  }

  #getMergeableClassAttr(
    attrs: Repeatable<Node.AttrNode>,
  ): (Node.AttrNamed & { value: Node.AttrValue }) | undefined {
    if (attrs) {
      for (const attr of attrs) {
        if (
          attr.type === NodeType.AttrNamed &&
          !attr.args &&
          attr.value?.type === NodeType.AttrValue &&
          !attr.value.bound &&
          this.#read(attr.name) === "class"
        ) {
          return attr as Node.AttrNamed & { value: Node.AttrValue };
        }
      }
    }
  }

  #getAttrTagName(tag: Node.AttrTag) {
    const { nameText } = tag;
    return (
      this.#lookup.get(nameText)?.targetProperty ||
      nameText.slice(nameText.lastIndexOf(":") + 1)
    );
  }

  #getAttrTagPath(tag: Node.AttrTag): string {
    let path = `"${this.#getAttrTagName(tag)}"`;
    let curTag = tag.parent;
    while (curTag) {
      if (curTag.type === NodeType.AttrTag) {
        path = `"${this.#getAttrTagName(curTag)}",${path}`;
      } else if (!isControlFlowTag(curTag as Node.Tag)) {
        break;
      }
      curTag = curTag.parent as Node.ParentTag;
    }
    return path;
  }

  /** The arguments of `attrTags` for the attribute tags of `tag`. */
  #getAttrTagsOwner(tag: Node.ParentTag): string {
    if (tag.type === NodeType.AttrTag) {
      const templateVar = tag.owner && this.#getTemplateVar(tag.owner);
      return templateVar
        ? `${templateVar},${this.#getAttrTagPath(tag)}`
        : varShared("any");
    }

    return this.#getTemplateVar(tag) || varShared("any");
  }

  #writeAttrTagTree(tree: AttrTagTree, valueExpression: string, nested?: true) {
    this.#extractor.write(
      `${varShared(nested ? "nestedAttrTagNames" : "attrTagNames")}(${valueExpression},input=>{\n`,
    );
    for (const name in tree) {
      const { tags, nested } = tree[name];
      for (const tag of tags) {
        this.#extractor.write('input["').copy(tag.name).write('"];\n');
      }

      if (nested) {
        this.#writeAttrTagTree(nested, `input["@${name}"]`, true);
      }
    }
    this.#extractor.write(`});`);
  }

  /** A tag's `#getAttrTagTree`, built once. */
  #getTagAttrTagTree(tag: Node.Tag) {
    if (!this.#attrTagTrees.has(tag)) {
      this.#attrTagTrees.set(tag, this.#getAttrTagTree(tag));
    }
    return this.#attrTagTrees.get(tag);
  }

  #getAttrTagTree(tag: Node.Tag | Node.AttrTag, attrTags?: AttrTagTree) {
    if (!tag.hasAttrTags || !tag.body) return attrTags;

    const curAttrTags = attrTags || {};
    for (const child of tag.body) {
      switch (child.type) {
        case NodeType.AttrTag: {
          const name = this.#getAttrTagName(child);
          const prev = curAttrTags[name];

          if (prev) {
            prev.tags.push(child);
            prev.nested = this.#getAttrTagTree(child, prev.nested);
          } else {
            curAttrTags[name] = {
              tags: [child],
              nested: this.#getAttrTagTree(child),
            };
          }
          break;
        }
        case NodeType.Tag:
          if (isControlFlowTag(child)) {
            this.#getAttrTagTree(child, curAttrTags);
          }
          break;
      }
    }

    return curAttrTags;
  }

  #testAtIndex(reg: RegExp, index: number) {
    reg.lastIndex = index;
    return reg.test(this.#code);
  }

  #execAtIndex(reg: RegExp, index: number) {
    reg.lastIndex = index;
    return reg.exec(this.#code);
  }
}

const enum ForTagType {
  unknown,
  of,
  in,
  to,
  until,
}
function getForTagType(parsed: Parsed, tag: Node.Tag) {
  if (tag.attrs) {
    for (const attr of tag.attrs) {
      if (attr.type === NodeType.AttrSpread) {
        return ForTagType.unknown;
      }

      switch (parsed.read(attr.name)) {
        case "of":
          return ForTagType.of;
        case "in":
          return ForTagType.in;
        case "to":
          return ForTagType.to;
        case "until":
          return ForTagType.until;
      }
    }
  }

  return ForTagType.unknown;
}

function getForTagRuntime(parsed: Parsed, tag: Node.Tag) {
  switch (getForTagType(parsed, tag)) {
    case ForTagType.of:
      return "forOfTag";
    case ForTagType.in:
      return "forInTag";
    case ForTagType.to:
      return "forToTag";
    case ForTagType.until:
      return "forUntilTag";
    default:
      return "forTag";
  }
}

function getForAttrTagRuntime(parsed: Parsed, tag: Node.Tag) {
  switch (getForTagType(parsed, tag)) {
    case ForTagType.of:
      return "forOfAttrTag";
    case ForTagType.in:
      return "forInAttrTag";
    case ForTagType.to:
      return "forToAttrTag";
    case ForTagType.until:
      return "forUntilAttrTag";
    default:
      return "forAttrTag";
  }
}

/**
 * Where a new import goes in a template without one: before its first
 * export, else after the comments leading its first node.
 */
function getImportInsertOffset({ program, code }: Parsed) {
  let offset: number | undefined;
  for (const node of program.static) {
    if (node.type === NodeType.Import) return;
    if (node.type === NodeType.Export) offset ??= node.start;
  }

  if (offset === undefined) {
    let firstNode: Node.AnyNode | undefined = program.static[0];
    const [firstBodyNode] = program.body;
    if (
      firstBodyNode &&
      (!firstNode || firstNode.start > firstBodyNode.start)
    ) {
      firstNode = firstBodyNode;
    }

    const comments = (firstNode as Node.Commentable | undefined)?.comments;
    offset = comments
      ? comments[comments.length - 1].end
      : firstNode
        ? firstNode.start
        : 0;
  }

  let lineStart = offset;
  while (isIndent(code[lineStart - 1])) lineStart--;
  if (lineStart === 0) return 0;
  if (code[lineStart - 1] === "\n") {
    return lineStart - (code[lineStart - 2] === "\r" ? 2 : 1);
  }

  let lineEnd = offset;
  while (isIndent(code[lineEnd])) lineEnd++;
  return isLineBreakAt(code, lineEnd) ? lineEnd : offset;
}

function isIndent(char: string | undefined) {
  return char === " " || char === "\t";
}

/** Whether the line ends at `offset`, by a line break or the end of the code. */
function isLineBreakAt(code: string, offset: number) {
  return (
    offset >= code.length || code[offset] === "\n" || code[offset] === "\r"
  );
}

/** The length of the line break at `offset`, if there is one. */
function lineBreakLength(code: string, offset: number) {
  return code.startsWith("\r\n", offset) ? 2 : code[offset] === "\n" ? 1 : 0;
}

/**
 * The first attribute tag in a control flow tag's body or in the control flow
 * nested in it.
 */
function getFirstAttrTag(tag: Node.ParentTag): Node.AttrTag | undefined {
  if (tag.body) {
    for (const child of tag.body) {
      if (child.type === NodeType.AttrTag) return child;
      if (
        child.type === NodeType.Tag &&
        child.hasAttrTags &&
        isControlFlowTag(child)
      ) {
        const first = getFirstAttrTag(child);
        if (first) return first;
      }
    }
  }
}

/** Where the attributes (or class API arguments) of a tag's input start. */
function getInputStart(tag: Node.ParentTag) {
  return minStart(
    minStart(minStart(tag.attrs?.[0]?.start, tag.args), tag.shorthandId),
    tag.shorthandClassNames?.[0],
  );
}

function skipSpacesBack(code: string, end: number) {
  while (isSpace(code.charAt(end - 1))) end--;
  return end;
}

/** Where what a tag's open tag has ends: before its `>` or `/>`, if any. */
function getOpenTagEnd(code: string, { open }: Node.ParentTag) {
  let end = Math.min(open.end, code.length);
  if (code.charAt(end - 1) === ">") {
    end--;
    if (code.charAt(end - 1) === "/") end--;
  }
  return end;
}

function minStart(start: number | undefined, range: Range | undefined) {
  return range && (start === undefined || range.start < start)
    ? range.start
    : start;
}

/**
 * Whether a body has rest attribute tags: attribute tags that are not all
 * written once (one is repeated, or given by an `<if>`, `<while>` or `<for>`),
 * and so are merged as groups.
 */
function hasRestAttrTags({
  staticAttrTags,
  dynamicAttrTagParents,
}: ProcessedBody) {
  return !!(
    dynamicAttrTagParents ||
    (staticAttrTags && staticAttrTags.length > 1)
  );
}

function varLocal(name: string) {
  return VAR_LOCAL_PREFIX + name;
}

function varShared(name: string) {
  return VAR_SHARED_PREFIX + name;
}

function getReturnTag(parent: Node.ParentNode) {
  if (parent.body) {
    for (const child of parent.body) {
      if (child.type === NodeType.Tag && child.nameText === "return") {
        return child;
      }
    }
  }
}

function isValueAttribute(
  attr: Node.AttrNode,
): attr is Node.AttrNamed & { value: Node.AttrValue } {
  return (
    attr.type === NodeType.AttrNamed && attr.value?.type === NodeType.AttrValue
  );
}

function resolveTagFile(tag: Tag) {
  return tag.types || tag.template || tag.renderer;
}

function isWhitespaceCode(code: number) {
  // For all practical purposes, the space character (32) and all the
  // control characters below it are whitespace.
  // This is also what the htmljs-parser considers a whitespace.
  return code <= 32;
}

/** Whether TypeScript has to read a file's JavaScript for its types. */
function isUntyped(file: string) {
  return (
    /js$/.test(file) &&
    !fs.existsSync(
      file.replace(REG_EXT, (ext) => `.d${ext.replace("js", "ts")}`),
    )
  );
}

function removeNewLines(str: string) {
  return str.replace(REG_NEW_LINE, " ");
}

function isEmptyRange(range: Range) {
  return range.start === range.end;
}

/**
 * Whether an attribute's name (from `start` to `end` in `code`) is one of
 * Marko 5's directives (`Marko.Directives`: `key`, `no-update`,
 * `no-update-if`, `no-update-body`, `no-update-body-if`), maybe with a
 * modifier after a `:` (`key:scoped`), which is dropped where the attribute
 * is written.
 */
function isDirectiveName(code: string, start: number, end: number) {
  let length: number;
  if (code.startsWith("key", start)) {
    length = 3;
  } else if (code.startsWith("no-update", start)) {
    length = code.startsWith("-body", start + 9) ? 14 : 9;
    if (code.startsWith("-if", start + length)) length += 3;
  } else {
    return false;
  }
  const next = start + length;
  // The name ends there, or its modifier follows a `:` (58).
  return next === end || (next < end && code.charCodeAt(next) === 58);
}
