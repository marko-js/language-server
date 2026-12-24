import snap from "mocha-snap";
import { setTimeout } from "timers/promises";
import type { LspMiddlewareTransformer } from "typescript-7/vscode";
import vscode from "vscode";
import { createConverter } from "vscode-languageclient/$test/common/protocolConverter";
import type { CompletionList } from "vscode-languageclient/node";

import { registerContentMapper } from "../index";
import {
  getTestDoc,
  startTypeScript,
  tempDir,
  updateTestDoc,
  writeTestFiles,
} from "./setup.test";

describe("completion", () => {
  it("tag name", async () => {
    await snap.inline(
      () => suggest("<spa█/>"),
      `
<span/>
`,
    );
  });

  it("open tag close", async () => {
    await snap.inline(
      () => suggest("<div>█"),
      `
<div>
    
</div>
`,
    );
  });

  it("attr name", async () => {
    const typescript = await provideTypeScriptCompletions();
    try {
      await snap.inline(
        () => suggest("<div aria-liv█>"),
        `
<div aria-live>
`,
      );
    } finally {
      typescript.dispose();
    }
  });

  it("attr name TypeScript quotes", async () => {
    const typescript = await provideTypeScriptCompletions();
    try {
      await snap.inline(
        () => suggest("<div ariaLab█>"),
        `
<div aria-label>
`,
      );
      // One the tag requires.
      await snap.inline(
        () =>
          suggest(
            '<define/Box|input: { "aria-label": string }|>a</define>\n<Box ariaLab█/>',
          ),
        `
<define/Box|input: { "aria-label": string }|>a</define>
<Box aria-label/>
`,
      );
      // Which a property needs.
      await snap.inline(
        () => suggest("<div ...{ ariaLab█ }>"),
        `
<div ...{ "aria-label" }>
`,
      );
    } finally {
      typescript.dispose();
    }
  });

  it("css prop", async () => {
    await snap.inline(
      () =>
        suggest(`style {
  div {
    colo█
  }
}`),
      `
style {
  div {
    color: ;
  }
}
`,
    );
  });

  it("template global", async () => {
    // One the template does not name yet: what a template may read is
    // declared in every one, so that it is offered. Without the words of the
    // open documents, so that the name is TypeScript's.
    const editor = vscode.workspace.getConfiguration("editor");
    await editor.update("wordBasedSuggestions", "off", true);
    const typescript = await provideTypeScriptCompletions();
    try {
      await snap.inline(
        () => suggest("<div>${$sig█}</div>"),
        `
<div>\${$signal}</div>
`,
      );
    } finally {
      typescript.dispose();
      await editor.update("wordBasedSuggestions", undefined, true);
    }
  });

  it("custom tag attr name", async () => {
    // As in the definition test: the tag is written before the page opens (and
    // becomes the edited document), so the page's directory finds it.
    await writeTestFiles({
      "attr-name/components/greeting.marko":
        "export interface Input { message: string }\n<div>${input.message}</div>\n",
    });
    await writeTestFiles({ "attr-name/index.marko": "" });
    // Without the words of the open documents (eg the tag's own `message`),
    // so that the name is TypeScript's.
    const editor = vscode.workspace.getConfiguration("editor");
    await editor.update("wordBasedSuggestions", "off", true);
    const typescript = await provideTypeScriptCompletions();
    try {
      await snap.inline(
        () => suggest("<greeting mess█/>"),
        `
<greeting message/>
`,
      );
    } finally {
      typescript.dispose();
      await editor.update("wordBasedSuggestions", undefined, true);
    }
  });
});

async function suggest(src: string) {
  await updateTestDoc(src);
  const doc = getTestDoc();
  const text = doc.getText();

  // Retry triggering suggestion if it takes longer to process, then give up
  // (returning the text as it is) before the test's timeout does.
  for (let tries = 0; tries < 15 && doc.getText() === text; tries++) {
    await vscode.commands.executeCommand("editor.action.triggerSuggest");
    await setTimeout(1000);
    await vscode.commands.executeCommand("acceptSelectedSuggestion");
  }

  return `\n${doc.getText().replace(/\r\n/g, "\n")}\n`;
}

/**
 * TypeScript 7's completions in templates (eg attribute names), through the
 * middleware this extension registers, as TypeScript's extension (not
 * installed here) provides them.
 */
async function provideTypeScriptCompletions() {
  type Transformer = LspMiddlewareTransformer<"textDocument/completion">;
  let transform: Transformer = (result) => result;
  const disposable = { dispose() {} };
  await registerContentMapper(
    {
      extension: vscode.extensions.getExtension("Marko-JS.marko-vscode")!,
      subscriptions: [],
    },
    {
      activate: async () => ({
        registerContentMappers: () => disposable,
        registerLspMiddleware: (_method: string, transformer: Transformer) => {
          transform = transformer;
          return disposable;
        },
      }),
    } as unknown as Parameters<typeof registerContentMapper>[1],
  );

  const conn = await startTypeScript(tempDir);
  const converter = createConverter(undefined, false, false, false);
  const versions = new Map<string, number>();
  const provider = vscode.languages.registerCompletionItemProvider("marko", {
    async provideCompletionItems(doc, { line, character }) {
      const uri = doc.uri.toString();
      const { version } = doc;
      if (!versions.has(uri)) {
        conn.sendNotification("textDocument/didOpen", {
          textDocument: {
            uri,
            languageId: "marko",
            version,
            text: doc.getText(),
          },
        });
      } else if (versions.get(uri) !== version) {
        conn.sendNotification("textDocument/didChange", {
          textDocument: { uri, version },
          contentChanges: [{ text: doc.getText() }],
        });
      }
      versions.set(uri, version);

      const params = { textDocument: { uri }, position: { line, character } };
      const result = await conn.sendRequest<CompletionList | null>(
        "textDocument/completion",
        params,
      );
      return converter.asCompletionResult(await transform(result, { params }));
    },
  });

  return {
    dispose() {
      provider.dispose();
      conn.dispose();
    },
  };
}
