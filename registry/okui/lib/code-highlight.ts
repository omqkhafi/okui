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

const KEYWORD =
  /^(?:abstract|as|async|await|break|case|catch|class|const|continue|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|private|protected|public|readonly|return|set|static|switch|throw|try|type|typeof|var|void|while|with|yield|true|false|null|undefined|NaN|Infinity|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE)$/;
const TYPE =
  /^(?:Array|Boolean|Date|Error|Map|Number|Promise|Record|Set|String|ReactNode|HTMLElement|Event|unknown|never|any|boolean|number|string|object)$/;
const CODE =
  /\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$-]*\b|[{}[\]();,.<>:=+*/!?|&-]/g;
// A shell line has its own comment mark, and `//` in it is part of an address, not a comment.
const SHELL = /#[^\n]*|"(?:\\.|[^"\\\n])*"|'[^'\n]*'|(?<![\w-])--?[A-Za-z][\w-]*|^[\w.-]+/gm;

const SHELLS = new Set(["bash", "sh", "shell", "zsh"]);
const MARKUP = new Set(["tsx", "jsx", "html", "svg", "xml", "vue"]);

function kindOf(
  value: string,
  source: string,
  index: number,
  language: string,
): CodeTokenKind | undefined {
  if (/^(?:\/\/|\/\*|<!--)/.test(value)) return "comment";
  if (/^["'`]/.test(value)) {
    const key = language === "json" && /^\s*:/.test(source.slice(index + value.length));
    return key ? "property" : "string";
  }
  if (/^\d/.test(value)) return "number";
  if (KEYWORD.test(value)) return "keyword";
  if (TYPE.test(value)) return "type";
  if (/^[{}[\]();,.<>:=+*/!?|&-]$/.test(value)) return "punctuation";
  const after = source.slice(index + value.length);
  if (MARKUP.has(language) && /<\/?$/.test(source.slice(0, index))) return "tag";
  if (language !== "json" && /^\s*\(/.test(after)) return "function";
  if ((language === "css" || MARKUP.has(language)) && /^\s*[:=]/.test(after)) return "property";
  return undefined;
}

/** The source as runs of text, each with the kind that colors it, if it has one. */
export function highlightCode(code: string, language: string): CodeToken[] {
  if (language === "text") return [{ value: code }];
  const shell = SHELLS.has(language);
  const tokens: CodeToken[] = [];
  let cursor = 0;
  for (const match of code.matchAll(shell ? SHELL : CODE)) {
    const value = match[0];
    const index = match.index;
    if (cursor < index) tokens.push({ value: code.slice(cursor, index) });
    const kind = !shell
      ? kindOf(value, code, index, language)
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
