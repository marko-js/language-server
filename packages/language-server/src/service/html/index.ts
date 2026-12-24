import { extractHTML, type Parsed } from "@marko/language-tools";
import axe from "axe-core";
import { JSDOM } from "jsdom";
import type { Diagnostic } from "vscode-languageserver";
import type { TextDocument } from "vscode-languageserver-textdocument";

import { getMarkoFile } from "../../utils/file";
import { get } from "../../utils/text-documents";
import type { Plugin } from "../types";
import { ruleExceptions } from "./axe-rules/rule-exceptions";

const extractCache = new WeakMap<Parsed, ReturnType<typeof extractHTML>>();
// Only a document's own text decides what is found in it, so that is kept
// until the text changes: every open document is asked again on any change.
const validated = new WeakMap<
  TextDocument,
  { code: string; diagnostics: Promise<Diagnostic[]> }
>();

const HTMLService: Partial<Plugin> = {
  commands: {
    "$/showHtmlOutput": async (uri: string) => {
      const doc = get(uri);
      if (doc?.languageId !== "marko") return;

      const { extracted } = extract(doc);

      return {
        language: "html",
        content: extracted.toString(),
      };
    },
  },
  doValidate(doc) {
    const code = doc.getText();
    let cached = validated.get(doc);
    if (cached?.code !== code) {
      validated.set(doc, (cached = { code, diagnostics: validate(doc) }));
      // One that failed can pass once something else (eg an install) changes.
      cached.diagnostics.catch(() => validated.delete(doc));
    }
    return cached.diagnostics;
  },
};

async function validate(doc: TextDocument): Promise<Diagnostic[]> {
  const { extracted, nodeDetails } = extract(doc);

  const jsdom = new JSDOM(extracted.toString(), {
    includeNodeLocations: true,
  });
  const { documentElement } = jsdom.window.document;

  const release = await acquireMutexLock();
  let report;
  try {
    report = await axe.run(documentElement, {
      runOnly: Object.keys(ruleExceptions),
      rules: {
        "color-contrast": { enabled: false },
      },
      resultTypes: ["violations"],
      elementRef: true,
    });
  } finally {
    release();
  }

  const diagnostics: Diagnostic[] = [];
  for (const { id, helpUrl, nodes } of report.violations) {
    const rule = ruleExceptions[id as keyof typeof ruleExceptions];
    for (const { element, failureSummary } of nodes) {
      if (!element) continue;
      if (element.dataset.markoNodeId) {
        const details = nodeDetails[element.dataset.markoNodeId];
        if (
          (rule.attrSpread && details.hasDynamicAttrs) ||
          (rule.unknownBody && details.hasDynamicBody) ||
          rule.dynamicAttrs?.some(
            (attr) => element.getAttribute(attr) === "dynamic",
          )
        ) {
          continue;
        }
      }

      const generatedLoc = jsdom.nodeLocation(element);
      if (!generatedLoc) continue;

      const sourceRange = extracted.sourceLocationAt(
        generatedLoc.startOffset + 1,
        generatedLoc.startOffset + 1 + element.tagName.length,
      );
      if (!sourceRange) continue;

      diagnostics.push({
        range: sourceRange,
        severity: 3,
        source: "axe-core",
        code: id,
        codeDescription: { href: helpUrl },
        message: failureSummary ?? "unknown accessibility issue",
      });
    }
  }
  return diagnostics;
}

function extract(doc: TextDocument) {
  const { parsed } = getMarkoFile(doc);
  let cached = extractCache.get(parsed);

  if (!cached) {
    cached = extractHTML(parsed);
    extractCache.set(parsed, cached);
  }

  return cached;
}

let lock: Promise<void> | undefined;
async function acquireMutexLock() {
  const currLock = lock;
  let resolve!: () => void;
  lock = new Promise((_) => (resolve = _));
  await currLock;
  return resolve;
}

export default HTMLService;
