import { type Node, NodeType, type Range } from "@marko/language-tools";
import { type DocumentSymbol, SymbolKind } from "vscode-languageserver";

import { type MarkoFile, processDoc } from "../../utils/file";
import type { Plugin } from "../types";
import { isHTML } from "./util/is-html";

const identifierReg = /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*/u;

export const findDocumentSymbols: Plugin["findDocumentSymbols"] = async (doc) =>
  processDoc(doc, extractDocumentSymbols);

/**
 * The tags of a document as its outline, each named by its tag variable
 * (eg `count` for `<let/count=0>`) if it has one.
 */
function extractDocumentSymbols({
  scheme,
  parsed,
  lookup,
}: MarkoFile): DocumentSymbol[] {
  const visit = (nodes: Node.ChildNode[] | undefined) => {
    const symbols: DocumentSymbol[] = [];
    for (const node of nodes || []) {
      if (node.type !== NodeType.Tag && node.type !== NodeType.AttrTag) {
        continue;
      }

      const { nameText } = node;
      const tagName =
        (node.type === NodeType.AttrTag ? parsed.read(node.name) : nameText) ||
        "<${...}>";
      let name = tagName;
      let nameRange: Range = node.name;
      let kind: SymbolKind =
        nameText && isHTML(lookup.get(nameText))
          ? SymbolKind.Property
          : SymbolKind.Class;

      const variable = node.var && parsed.read(node.var.value).trim();
      if (variable) {
        // Without its type, or a pattern as it is written.
        name =
          identifierReg.exec(variable)?.[0] || variable.replace(/\s+/g, " ");
        nameRange = node.var!.value;
        kind = SymbolKind.Variable;
      }

      symbols.push({
        name,
        detail: name === tagName ? undefined : tagName,
        kind,
        range: parsed.locationAt(node),
        selectionRange: parsed.locationAt(nameRange),
        children: visit(node.body),
      });
    }
    return symbols;
  };

  return scheme === "file" ? visit(parsed.program.body) : [];
}
