import { type Node, NodeType, type Range } from "@marko/language-tools";
import type { CompletionItem } from "vscode-languageserver";

import type { MarkoFile } from "../../../utils/file";
import getTagNameCompletion from "../util/get-tag-name-completion";
import type { CompletionMeta, CompletionResult } from ".";

export function OpenTagName({
  node,
  file,
}: CompletionMeta<Node.OpenTagName>): CompletionResult {
  const tag = node.parent;
  return tag.type === NodeType.AttrTag
    ? completeAttrTags(file, node, tag.owner)
    : completeTags(
        file,
        node,
        // Only a concise tag at the root can be a statement.
        !!tag.concise && tag.parent.type === NodeType.Program,
      );
}

/** The tags, and attribute tags of `parent`, for a `<` with no name yet. */
export function completeNewTag(
  file: MarkoFile,
  offset: number,
  parent: Node.AnyNode | undefined,
): CompletionItem[] {
  const range = { start: offset, end: offset };
  return [
    ...completeAttrTags(
      file,
      range,
      parent?.type === NodeType.Tag ? parent : undefined,
    ),
    ...completeTags(file, range, false),
  ];
}

function completeAttrTags(
  { parsed, filename, lookup }: MarkoFile,
  range: Range,
  owner: Node.Tag | undefined,
) {
  const result: CompletionItem[] = [];
  const nestedTags = owner?.nameText && lookup.get(owner.nameText)?.nestedTags;
  for (const key in nestedTags || undefined) {
    if (key !== "*") {
      result.push(
        getTagNameCompletion({
          tag: (nestedTags as Record<string, any>)[key],
          range: parsed.locationAt(range),
          importer: filename,
        }),
      );
    }
  }
  return result;
}

function completeTags(
  { parsed, filename, lookup }: MarkoFile,
  range: Range,
  withStatements: boolean,
) {
  const result: CompletionItem[] = [];
  const location = parsed.locationAt(range);
  for (const tag of lookup.tags) {
    if (!(
      tag.name === "*" ||
      tag.isNestedTag ||
      (!withStatements && tag.parseOptions?.statement) ||
      (tag.name[0] === "_" &&
        /^@?marko[/-]|[\\/]node_modules[\\/]/.test(tag.filePath))
    )) {
      const completion = getTagNameCompletion({
        tag,
        range: location,
        importer: filename,
      });
      completion.sortText = `0${completion.label}`; // Ensure higher priority than typescript.
      result.push(completion);
    }
  }
  return result;
}
