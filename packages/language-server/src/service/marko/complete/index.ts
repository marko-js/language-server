import { type Node, NodeType } from "@marko/language-tools";
import { TagType } from "htmljs-parser";
import type { CompletionItem, CompletionParams } from "vscode-languageserver";

import { getMarkoFile, type MarkoFile } from "../../../utils/file";
import type { Plugin, Result } from "../../types";
import { AttrValue } from "./AttrValue";
import { Import } from "./Import";
import { completeNewTag, OpenTagName } from "./OpenTagName";
import { Tag } from "./Tag";

export type CompletionResult = Result<CompletionItem[]>;
export interface CompletionMeta<N = unknown> {
  file: MarkoFile;
  params: CompletionParams;
  offset: number;
  node: N;
}

const handlers: Record<
  string,
  (data: CompletionMeta<any>) => CompletionResult
> = {
  Tag,
  OpenTagName,
  AttrValue,
  Import,
  Static: Import,
};

export const doComplete: Plugin["doComplete"] = async (doc, params) => {
  const file = getMarkoFile(doc);
  const offset = doc.offsetAt(params.position);
  const node = file.parsed.nodeAt(offset);
  return {
    items:
      (isNewTag(file, offset, node)
        ? completeNewTag(
            file,
            offset,
            node.type === NodeType.Text ? node.parent : node,
          )
        : await handlers[NodeType[node.type]]?.({
            file,
            params,
            offset,
            node,
          })) || [],
    isIncomplete: true,
  };
};

const endOfLastLineReg = /^[ \t]*<\s*$/;

/**
 * Whether a tag's name is to start at `offset`. A `<` alone is text to the
 * parser, or nothing at all where the document ends.
 */
function isNewTag({ code }: MarkoFile, offset: number, node: Node.AnyNode) {
  // Not in a closing tag or a comment already there.
  if (code[offset - 1] !== "<" || /[/!]/.test(code.charAt(offset))) {
    return false;
  }
  switch (node.type) {
    case NodeType.Text:
      return (
        node.parent.type === NodeType.Program ||
        node.parent.bodyType === TagType.html
      );
    case NodeType.Program:
    case NodeType.Tag:
    case NodeType.AttrTag: {
      const isProgram = node.type === NodeType.Program;
      if (!isProgram && node.bodyType !== TagType.html) return false;
      // Right after other content, or at the start of the last line.
      const previous =
        node.body?.[node.body.length - 1] ||
        (isProgram ? undefined : node.open);
      return (
        previous?.end === offset - 1 ||
        endOfLastLineReg.test(
          code.slice(code.lastIndexOf("\n", offset - 1) + 1),
        )
      );
    }
    default:
      return false;
  }
}
