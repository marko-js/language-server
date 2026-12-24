// The content mapper the extension contributes for `.marko` files outside
// a tsconfig naming one, with the bundled compiler where a project has none.
import * as defaultTranslator from "marko/translator";
import path from "path";

import * as Project from "../../language-tools/src/util/project";

Project.setDefaultCompilerMeta(defaultTranslator);

const typesDir = path.join(__dirname, "types/node_modules");
Project.setInternalTypesFile(path.join(__dirname, "marko.internal.d.ts"));
Project.setDefaultMarkoTypesFile(path.join(typesDir, "marko/index.d.ts"));

// The bundled compiler's core tags name their types by package, which a
// project without Marko cannot import: they point at the bundled copies.
for (const [, taglib] of Project.getConfig().translator.taglibs) {
  for (const tag of Object.values(taglib)) {
    if (typeof tag?.types === "string") {
      tag.types = path.join(typesDir, tag.types);
    }
  }
}

// Serves on stdio once loaded.
import "../../language-tools/src/content-mapper";
