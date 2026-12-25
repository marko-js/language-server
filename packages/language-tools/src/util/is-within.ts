import path from "path";

/** Whether `file` is `parent` or inside it. */
export function isWithin(parent: string, file: string) {
  const rel = path.relative(parent, file);
  return (
    rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel)
  );
}
