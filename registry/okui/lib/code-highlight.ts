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
  | "punctuation"
  // The outcome of a line of terminal output.
  | "error"
  | "warning"
  | "success"
  | "info";

export type CodeToken = { value: string; kind?: CodeTokenKind };

const SCRIPT_KEYWORD =
  /^(?:abstract|as|async|await|break|case|catch|class|const|continue|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|private|protected|public|readonly|return|set|static|switch|throw|try|type|typeof|var|void|while|with|yield|true|false|null|undefined|NaN|Infinity|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE)$/;
const PYTHON_KEYWORD =
  /^(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|self|True|False|try|while|with|yield)$/;
const SQL_KEYWORD =
  /^(?:select|from|where|insert|into|values|update|set|delete|create|alter|drop|table|index|view|join|inner|left|right|outer|full|cross|on|using|group|by|order|asc|desc|having|limit|offset|union|all|distinct|as|and|or|not|null|is|in|like|ilike|between|exists|case|when|then|else|end|primary|key|foreign|references|default|true|false|with|recursive|over|partition|returning|constraint|unique|check|cascade|begin|commit|rollback|transaction|explain|if|add|column|rename|to|truncate|grant|revoke)$/i;
const SQL_TYPE =
  /^(?:int|integer|bigint|smallint|serial|bigserial|numeric|decimal|real|float|double|boolean|bool|char|varchar|text|uuid|json|jsonb|date|time|timestamp|timestamptz|interval|bytea|blob)$/i;
const GO_KEYWORD =
  /^(?:break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var|true|false|nil)$/;
const RUST_KEYWORD =
  /^(?:as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while)$/;
const DOCKER_KEYWORD =
  /^(?:FROM|RUN|CMD|COPY|ADD|ENV|ARG|WORKDIR|EXPOSE|ENTRYPOINT|USER|VOLUME|LABEL|AS|HEALTHCHECK|SHELL|ONBUILD|STOPSIGNAL)$/;
const CONFIG_KEYWORD = /^(?:true|false)$/;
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
// Config files that write a name, an equals sign and a value.
const CONFIG = new Set(["toml", "ini", "env"]);
const MARKUP = new Set(["tsx", "jsx", "html", "svg", "xml", "vue"]);
const FAMILY: Record<string, Family> = {
  python: "hash",
  yaml: "hash",
  toml: "hash",
  ini: "hash",
  env: "hash",
  dockerfile: "hash",
  sql: "dash",
};
const ALIAS: Record<string, string> = {
  py: "python",
  yml: "yaml",
  patch: "diff",
  rs: "rust",
  golang: "go",
  md: "markdown",
  docker: "dockerfile",
  dotenv: "env",
  console: "terminal",
  output: "terminal",
  log: "terminal",
  "shell-session": "terminal",
  shellsession: "terminal",
};

/** The name a language goes by here: `py` is `python`, `yml` is `yaml`, `patch` is `diff`. */
export function languageName(language: string): string {
  const name = language.toLowerCase().replace(/^\./, "");
  return ALIAS[name] ?? name;
}

function keywordOf(language: string) {
  if (language === "python") return PYTHON_KEYWORD;
  if (language === "sql") return SQL_KEYWORD;
  if (language === "yaml") return YAML_KEYWORD;
  if (language === "go") return GO_KEYWORD;
  if (language === "rust") return RUST_KEYWORD;
  if (language === "dockerfile") return DOCKER_KEYWORD;
  if (CONFIG.has(language)) return CONFIG_KEYWORD;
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
  if (language === "sql" && SQL_TYPE.test(value)) return "type";
  if (TYPE.test(value) && language !== "sql") return "type";
  if (/^[{}[\]();,.<>:=+*/!?|&-]$/.test(value)) return "punctuation";
  const after = source.slice(index + value.length);
  if (MARKUP.has(language) && /<\/?$/.test(source.slice(0, index))) return "tag";
  if (language === "yaml") return /^\s*:(?:\s|$)/.test(after) ? "property" : undefined;
  if (CONFIG.has(language)) return /^\s*=/.test(after) ? "property" : undefined;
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

// Terminal output. A line that starts with a prompt is a command, written like a shell line; the
// rest is what the command printed, with the words that say how it went, addresses, paths and
// measures colored. The words are found by their spelling, so this is a reading aid and not a parser.
const PROMPT_LINE = /^(\s*)([$>%])(\s+)(.*)$/;
const OUTPUT: [RegExp, CodeTokenKind][] = [
  [/^(?:error|err!?|failed|failure|fatal|exception|denied|✖|✗|×)$/i, "error"],
  [/^(?:warn|warning|warnings|deprecated)$/i, "warning"],
  [/^(?:success|successful|successfully|passed|done|ready|compiled|ok|✓|✔)$/i, "success"],
  [/^(?:info|note|hint)$/i, "info"],
];
const OUTPUT_PATTERN =
  /https?:\/\/[^\s)]+|(?:\.{1,2}\/|~\/|\/)[\w.@/-]+|\b\d+(?:\.\d+)?(?:ms|s|kb|mb|gb|%|B)\b|\b[A-Za-z!]+\b|[✖✗×✓✔]/g;

function highlightOutputLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let cursor = 0;
  for (const match of line.matchAll(OUTPUT_PATTERN)) {
    const value = match[0];
    const kind: CodeTokenKind | undefined = /^(?:https?:|\.{0,2}\/|~\/)/.test(value)
      ? "property"
      : /^\d/.test(value)
        ? "number"
        : OUTPUT.find(([pattern]) => pattern.test(value))?.[1];
    if (!kind) continue;
    if (cursor < match.index) tokens.push({ value: line.slice(cursor, match.index) });
    tokens.push({ value, kind });
    cursor = match.index + value.length;
  }
  if (cursor < line.length) tokens.push({ value: line.slice(cursor) });
  return tokens;
}

function highlightTerminal(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lines = code.split("\n");
  lines.forEach((line, at) => {
    const prompt = PROMPT_LINE.exec(line);
    if (prompt) {
      const [, lead = "", mark = "", gap = "", command = ""] = prompt;
      if (lead) tokens.push({ value: lead });
      tokens.push({ value: mark, kind: "punctuation" }, { value: gap });
      tokens.push(...highlightCode(command, "bash"));
    } else tokens.push(...highlightOutputLine(line));
    if (at < lines.length - 1) tokens.push({ value: "\n" });
  });
  return tokens;
}

// ANSI colors, as the escape sequences a terminal prints. Each color becomes the kind that reads the
// same in a theme: red is an error, green a success, yellow a warning, blue an info. The escapes are
// not text: they are dropped, so what is shown (and copied) is what a terminal would have drawn.
const ESC = String.fromCharCode(27);
const ANSI = new RegExp(`${ESC}\\[([0-9;]*)m`, "g");
const ANSI_OTHER = new RegExp(`${ESC}\\[[0-9;?]*[A-LN-Za-ln-z]`, "g");
const ANSI_COLOR: Record<number, CodeTokenKind | undefined> = {
  31: "error",
  32: "success",
  33: "warning",
  34: "info",
  35: "keyword",
  36: "type",
  90: "comment",
  91: "error",
  92: "success",
  93: "warning",
  94: "info",
  95: "keyword",
  96: "type",
};

/** The text with its ANSI escape sequences taken out. */
export function stripAnsi(code: string): string {
  return code.replace(ANSI, "").replace(ANSI_OTHER, "");
}

function highlightAnsi(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let color: CodeTokenKind | undefined;
  let dim = false;
  let cursor = 0;
  const push = (text: string) => {
    const value = text.replace(ANSI_OTHER, "");
    if (value) tokens.push({ value, kind: color ?? (dim ? "comment" : undefined) });
  };
  for (const match of code.matchAll(ANSI)) {
    push(code.slice(cursor, match.index));
    cursor = match.index + match[0].length;
    const codes = (match[1] || "0").split(";").map(Number);
    for (let at = 0; at < codes.length; at += 1) {
      const value = codes[at] ?? 0;
      if (value === 0) {
        color = undefined;
        dim = false;
      } else if (value === 2) dim = true;
      else if (value === 22) dim = false;
      else if (value === 39) color = undefined;
      else if (value === 38 || value === 48) at += codes[at + 1] === 5 ? 2 : 4;
      else if (value in ANSI_COLOR) color = ANSI_COLOR[value];
    }
  }
  push(code.slice(cursor));
  return tokens;
}

// Markdown, a line at a time: a heading, a quote, a fence and what it holds, a list mark, and
// `code` and [links](url) inside a line.
function highlightMarkdown(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lines = code.split("\n");
  let fenced = false;
  lines.forEach((line, at) => {
    const text = at < lines.length - 1 ? `${line}\n` : line;
    if (/^\s*```/.test(line)) {
      fenced = !fenced;
      tokens.push({ value: text, kind: "comment" });
    } else if (fenced) tokens.push({ value: text, kind: "string" });
    else if (/^#{1,6}\s/.test(line)) tokens.push({ value: text, kind: "keyword" });
    else if (/^\s*>/.test(line)) tokens.push({ value: text, kind: "comment" });
    else {
      const mark = /^(\s*(?:[-*+]|\d+\.)\s)/.exec(line)?.[1];
      let cursor = 0;
      if (mark) {
        tokens.push({ value: mark, kind: "punctuation" });
        cursor = mark.length;
      }
      const rest = text.slice(cursor);
      let at2 = 0;
      for (const match of rest.matchAll(/`[^`\n]+`|\[[^\]\n]+\]\([^)\n]*\)|\*\*[^*\n]+\*\*/g)) {
        if (at2 < match.index) tokens.push({ value: rest.slice(at2, match.index) });
        const value = match[0];
        tokens.push({
          value,
          kind: value.startsWith("`") ? "string" : value.startsWith("[") ? "property" : "type",
        });
        at2 = match.index + value.length;
      }
      if (at2 < rest.length) tokens.push({ value: rest.slice(at2) });
    }
  });
  return tokens;
}

/** The source as runs of text, each with the kind that colors it, if it has one. */
export function highlightCode(code: string, language: string): CodeToken[] {
  const name = languageName(language);
  if (name === "text") return [{ value: code }];
  if (name === "diff") return highlightDiff(code);
  if (name === "terminal") return highlightTerminal(code);
  if (name === "ansi") return highlightAnsi(code);
  if (name === "markdown") return highlightMarkdown(code);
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
