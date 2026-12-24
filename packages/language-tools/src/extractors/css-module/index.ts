import { SpanMapFeature } from "../../content-mapper/protocol";
import type { Range } from "../../parser";
import type { SpanMapWriter } from "../../util/span-map-writer";
import { ScriptLang } from "../script/script-lang";

const identifierReg = /^[A-Za-z_$][\w$]*$/;

/** What a selector serves: finding and renaming the class/id it declares. */
const selectorFeatures =
  SpanMapFeature.Hover |
  SpanMapFeature.Definition |
  SpanMapFeature.References |
  SpanMapFeature.DocumentHighlights |
  SpanMapFeature.Rename;

/** What links a selector to the others of its name. */
const linkFeatures =
  SpanMapFeature.References |
  SpanMapFeature.DocumentHighlights |
  SpanMapFeature.Rename;

/**
 * Write `value` (of type `any`) as a CSS module: an object of the class and id
 * names in it.
 */
export function writeStyleModule(
  writer: SpanMapWriter,
  selectors: Map<string, Range[]>,
  value: string,
  lang: ScriptLang,
) {
  // Declared at each of its selectors, a name is a property for each: one
  // that is used at each too is found and renamed at all of them, from any.
  const linked = [...selectors].filter(
    ([name, ranges]) => ranges.length > 1 || !identifierReg.test(name),
  );
  if (lang === ScriptLang.ts) {
    writer.write("((styles: ");
    writeStyleModuleType(writer, selectors);
    writer.write(") => (");
  } else {
    writer.write("((/** @type {");
    writeStyleModuleType(writer, selectors);
    writer.write("} */ styles) => (");
  }
  for (const [name, ranges] of linked) {
    for (const range of ranges) {
      if (identifierReg.test(name)) {
        writer.write("styles.").copy(range, linkFeatures).write(", ");
      } else {
        writer.write('styles["').copy(range, linkFeatures).write('"], ');
      }
    }
  }
  writer.write(`styles))(${value})`);
}

/** Write an object type of a CSS module's names, each at all its selectors. */
function writeStyleModuleType(
  writer: SpanMapWriter,
  selectors: Map<string, Range[]>,
) {
  // The first range of every name, then the second of those with one, etc.
  const types: [name: string, range: Range][][] = [[]];
  for (const [name, ranges] of selectors) {
    ranges.forEach((range, i) => (types[i] ||= []).push([name, range]));
  }

  types.forEach((names, i) => {
    writer.write(i ? " & {" : "{");
    for (const [name, range] of names) {
      writer.write(" ");
      if (identifierReg.test(name)) writer.copy(range, selectorFeatures);
      else
        writer.alias(
          range,
          JSON.stringify(name),
          selectorFeatures & ~linkFeatures,
        );
      writer.write(": string;");
    }
    writer.write(" }");
  });
}
