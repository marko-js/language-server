import * as defaultCore from "@marko/compiler/core";
import { Project } from "@marko/language-tools";
import * as defaultTranslator from "marko/translator";

Project.setDefaultCompilerMeta(defaultTranslator, defaultCore);
