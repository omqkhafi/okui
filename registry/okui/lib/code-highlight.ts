// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the Arc code block (https://uiarc.dev/components/code-block).
//
// MIT License
//
// Copyright (c) 2026 Elia Kuratli
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

// A small highlighter: one pass of one pattern, no language bundles. It is enough for the snippets
// of a documentation page or an install command; a page that needs many languages wants a real one.

export type CodeTokenKind =
  | "comment"
  | "string"
  | "number"
  | "keyword"
  | "type"
  | "function"
  | "property"
  | "tag"
  | "punctuation";

export type CodeToken = { value: string; kind?: CodeTokenKind };

const SCRIPT_KEYWORD =
  /^(?:abstract|as|async|await|break|case|catch|class|const|continue|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|private|protected|public|readonly|return|set|static|switch|throw|try|type|typeof|var|void|while|with|yield|true|false|null|undefined|NaN|Infinity|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE)$/;
const PYTHON_KEYWORD =
  /^(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|self|True|False|try|while|with|yield)$/;
const SQL_KEYWORD =
  /^(?:select|from|where|insert|into|values|update|set|delete|create|alter|drop|table|index|view|join|inner|left|right|outer|full|on|group|by|order|having|limit|offset|union|all|distinct|as|and|or|not|null|is|in|like|between|exists|case|when|then|else|end|primary|key|foreign|references|default|true|false)$/i;
const YAML_KEYWORD = /^(?:true|false|null|yes|no|on|off)$/i;
const TYPE =
  /^(?:Array|Boolean|Date|Error|Map|Number|Promise|Record|Set|String|ReactNode|HTMLElement|Event|unknown|never|any|boolean|number|string|object)$/;

// How a language writes a comment: `//` and `/* */` (also `<!-- -->`), `#`, or `--`.
type Family = "slash" | "hash" | "dash";
const TAIL = "|\\b\\d+(?:\\.\\d+)?\\b|\\b[A-Za-z_$][\\w$-]*\\b|[{}[\\]();,.<>:=+*/!?|&-]";
const STRINGS = "`(?:\\\\.|[^`\\\\])*`|\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'";
const PATTERN: Record<Family, RegExp> = {
  slash: new RegExp(
    `\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*|<!--[\\s\\S]*?-->|${STRINGS}${TAIL}`,
    "g",
  ),
  hash: new RegExp(`#[^\\n]*|${STRINGS}${TAIL}`, "g"),
  dash: new RegExp(`--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|${STRINGS}${TAIL}`, "g"),
};
// A shell line has its own comment mark, and `//` in it is part of an address, not a comment.
const SHELL = /#[^\n]*|"(?:\\.|[^"\\\n])*"|'[^'\n]*'|(?<![\w-])--?[A-Za-z][\w-]*|^[\w.-]+/gm;

const SHELLS = new Set(["bash", "sh", "shell", "zsh"]);
const MARKUP = new Set(["tsx", "jsx", "html", "svg", "xml", "vue"]);
const FAMILY: Record<string, Family> = {
  python: "hash",
  yaml: "hash",
  sql: "dash",
};
const ALIAS: Record<string, string> = { py: "python", yml: "yaml", patch: "diff" };

/** The name a language goes by here: `py` is `python`, `yml` is `yaml`, `patch` is `diff`. */
export function languageName(language: string): string {
  const name = language.toLowerCase().replace(/^\./, "");
  return ALIAS[name] ?? name;
}

function keywordOf(language: string) {
  if (language === "python") return PYTHON_KEYWORD;
  if (language === "sql") return SQL_KEYWORD;
  if (language === "yaml") return YAML_KEYWORD;
  return SCRIPT_KEYWORD;
}

function kindOf(
  value: string,
  source: string,
  index: number,
  language: string,
): CodeTokenKind | undefined {
  if (/^(?:\/\/|\/\*|<!--)/.test(value)) return "comment";
  const family = FAMILY[language] ?? "slash";
  if (family === "hash" && value.startsWith("#")) return "comment";
  if (family === "dash" && value.startsWith("--")) return "comment";
  if (/^["'`]/.test(value)) {
    const key =
      (language === "json" || language === "yaml") &&
      /^\s*:/.test(source.slice(index + value.length));
    return key ? "property" : "string";
  }
  if (/^\d/.test(value)) return "number";
  if (keywordOf(language).test(value)) return "keyword";
  if (TYPE.test(value) && language !== "sql") return "type";
  if (/^[{}[\]();,.<>:=+*/!?|&-]$/.test(value)) return "punctuation";
  const after = source.slice(index + value.length);
  if (MARKUP.has(language) && /<\/?$/.test(source.slice(0, index))) return "tag";
  if (language === "yaml") return /^\s*:(?:\s|$)/.test(after) ? "property" : undefined;
  if (language !== "json" && /^\s*\(/.test(after)) return "function";
  if ((language === "css" || MARKUP.has(language)) && /^\s*[:=]/.test(after)) return "property";
  return undefined;
}

// A patch: the header lines, the hunk marks, and the lines it adds and removes.
function highlightDiff(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lines = code.split("\n");
  lines.forEach((line, at) => {
    const text = at < lines.length - 1 ? `${line}\n` : line;
    if (!text) return;
    const kind: CodeTokenKind | undefined =
      /^(?:\+\+\+|---|diff |index |new file|deleted file)/.test(line)
        ? "comment"
        : line.startsWith("@@")
          ? "type"
          : line.startsWith("+")
            ? "string"
            : line.startsWith("-")
              ? "function"
              : undefined;
    tokens.push({ value: text, kind });
  });
  return tokens;
}

/** The source as runs of text, each with the kind that colors it, if it has one. */
export function highlightCode(code: string, language: string): CodeToken[] {
  const name = languageName(language);
  if (name === "text") return [{ value: code }];
  if (name === "diff") return highlightDiff(code);
  const shell = SHELLS.has(name);
  const tokens: CodeToken[] = [];
  let cursor = 0;
  for (const match of code.matchAll(shell ? SHELL : PATTERN[FAMILY[name] ?? "slash"])) {
    const value = match[0];
    const index = match.index;
    if (cursor < index) tokens.push({ value: code.slice(cursor, index) });
    const kind = !shell
      ? kindOf(value, code, index, name)
      : value.startsWith("#")
        ? "comment"
        : /^["']/.test(value)
          ? "string"
          : value.startsWith("-")
            ? "property"
            : "function";
    tokens.push({ value, kind });
    cursor = index + value.length;
  }
  if (cursor < code.length) tokens.push({ value: code.slice(cursor) });
  return tokens;
}

/**
 * The tokens cut at each line break, one list per line, so a block can draw a line at a time. A
 * run that spans lines (a comment, a template string) is split, and nothing is lost: the lines
 * joined by `\n` are the source.
 */
export function splitCodeLines(tokens: readonly CodeToken[]): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.value.split("\n");
    parts.forEach((part, at) => {
      if (at > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ value: part, kind: token.kind });
    });
  }
  return lines;
}
