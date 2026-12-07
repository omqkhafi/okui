// SPDX-License-Identifier: Apache-2.0
// Build-time syntax highlighting. The theme is a set of CSS variables (see globals.css), so one
// output serves light and dark and no highlighter code reaches the browser.
import { createCssVariablesTheme, createHighlighter, type Highlighter } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const THEME = createCssVariablesTheme({
  name: "okui",
  variablePrefix: "--code-",
  variableDefaults: {},
  fontStyle: true,
});

export const LANGUAGES = ["tsx", "ts", "json", "css", "bash", "html", "text"] as const;
const ALIASES: Record<string, (typeof LANGUAGES)[number]> = {
  typescript: "ts",
  shell: "bash",
  sh: "bash",
  plaintext: "text",
  txt: "text",
};

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighter({
    themes: [THEME],
    langs: LANGUAGES.filter((lang) => lang !== "text"),
    engine: createJavaScriptRegexEngine(),
  });
  return highlighter;
}

/** Highlighted HTML for `code`. `lines` are 1-based line numbers to mark. */
export async function highlight(code: string, lang: string, lines: number[] = []): Promise<string> {
  const language = ALIASES[lang] ?? lang;
  if (!(LANGUAGES as readonly string[]).includes(language)) {
    throw new Error(`Unsupported code language "${lang}". Add it to LANGUAGES in highlight.ts.`);
  }
  const marked = new Set(lines);
  return (await getHighlighter()).codeToHtml(code.replace(/\n$/, ""), {
    lang: language === "text" ? "text" : language,
    theme: "okui",
    transformers: [
      {
        pre(node) {
          delete node.properties.style;
          delete node.properties.tabindex;
        },
        line(node, line) {
          node.properties["data-line"] = "";
          if (marked.has(line)) node.properties["data-highlighted"] = "";
        },
      },
    ],
  });
}
