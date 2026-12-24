import type { Tag } from "@marko/compiler/project";

export function isHTML(tag: Tag | undefined) {
  return tag ? tag.native && !tag.types : false;
}
