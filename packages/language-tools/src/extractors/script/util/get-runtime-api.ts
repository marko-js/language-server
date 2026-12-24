import type { Lookup } from "@marko/compiler/project";

import { type Node, NodeType, type Parsed } from "../../../parser";

export type RuntimeAPI = (typeof RuntimeAPI)[keyof typeof RuntimeAPI];
export const RuntimeAPI = {
  tags: "tags",
  class: "class",
} as const;

type Rules = Pick<Lookup, "forceAPI" | "fallbackAPI" | "get">;

// The compiler supplies the directory rules. Scan the parser's existing
// nodes for the same syntax features as the interop translator.
export function getRuntimeAPI(lookup: Rules, parsed: Parsed): RuntimeAPI {
  if (lookup.forceAPI) return lookup.forceAPI;
  const { program } = parsed;
  for (const node of program.static) {
    const api = directive(parsed, node);
    if (api) return api;
    if (node.type === NodeType.Class || node.type === NodeType.Style)
      return RuntimeAPI.class;
  }
  return (
    scanBody(lookup, parsed, program.body) ??
    directive(parsed, program) ??
    lookup.fallbackAPI
  );
}

function directive(parsed: Parsed, node: Node.Commentable) {
  if (node.comments)
    for (const comment of node.comments) {
      switch (parsed.read(comment.value).trim()) {
        case "use tags":
          return RuntimeAPI.tags;
        case "use class":
          return RuntimeAPI.class;
      }
    }
}

function scanBody(
  lookup: Rules,
  parsed: Parsed,
  body: Node.ChildNode[],
): RuntimeAPI | undefined {
  for (const child of body) {
    if ("comments" in child) {
      const api = directive(parsed, child);
      if (api) return api;
    }
    if (child.type === NodeType.Scriptlet) return RuntimeAPI.class;
    if (child.type !== NodeType.Tag && child.type !== NodeType.AttrTag)
      continue;
    if (child.var) return RuntimeAPI.tags;
    const def = child.nameText && lookup.get(child.nameText);
    if (def && def.taglibId === "marko-core") {
      const api = coreAPI(def.name);
      if (api) return api;
    }
    if (child.attrs && !(def && def.parseOptions?.rawOpenTag)) {
      for (const attr of child.attrs) {
        if (attr.type === NodeType.AttrSpread) continue;
        if (attr.args && attr.args.value.start < attr.args.value.end)
          return RuntimeAPI.class;
        if (attr.value?.type === NodeType.AttrValue && attr.value.bound)
          return RuntimeAPI.tags;
      }
    }
    if (child.body) {
      const api = scanBody(lookup, parsed, child.body);
      if (api) return api;
    }
  }
}

function coreAPI(name: string) {
  switch (name) {
    case "await-reorderer":
    case "class":
    case "include-html":
    case "include-text":
    case "init-components":
    case "macro":
    case "module-code":
    case "while":
      return RuntimeAPI.class;
    case "const":
    case "debug":
    case "define":
    case "id":
    case "let":
    case "lifecycle":
    case "log":
    case "return":
    case "show":
    case "try":
      return RuntimeAPI.tags;
  }
}
