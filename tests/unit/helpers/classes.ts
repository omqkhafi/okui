// SPDX-License-Identifier: Apache-2.0

// The one class reader of the unit tests. A class string is read in two steps: `stringLiterals` cuts
// the string and template literals out of a source file, and `classTokens` splits a piece of text at
// the delimiters of a class list without breaking an arbitrary value (`w-[calc(100%-1rem)]`) or a
// variable form (`h-(--ok-control-md)`) apart. `parseToken` then separates the variants from the
// utility. The physical-class lint (physical.ts) and the design-system ratchets read through these.
//
// What it cannot do: tell a class string from any other string. A rule that reads the tokens
// therefore matches the shape of one utility, never "anything in a string".

export type Literal = { text: string; line: number };

/**
 * The text of every string and template literal of a TypeScript source, with the line it starts on.
 * A template is cut at each `${}` and the code inside is read for the literals it holds, so
 * `ml-${n} flex` is two pieces. Comments are skipped. A quoted string ends at the end of its line, so
 * an apostrophe in JSX text never swallows the rest of the file.
 */
export function stringLiterals(source: string): Literal[] {
  return lex(source).literals;
}

/** The source with each comment blanked, so the lines and the columns stay where they were. */
export function stripComments(source: string): string {
  let out = "";
  let at = 0;
  for (const [start, end] of lex(source).comments) {
    out += source.slice(at, start) + source.slice(start, end).replace(/[^\n]/g, " ");
    at = end;
  }
  return out + source.slice(at);
}

function lex(source: string): { literals: Literal[]; comments: [number, number][] } {
  const out: Literal[] = [];
  const comments: [number, number][] = [];
  let pos = 0;
  let line = 1;

  const step = () => {
    if (source[pos] === "\n") line++;
    pos++;
  };

  function code(stop: string) {
    let depth = 0;
    while (pos < source.length) {
      const char = source[pos]!;
      if (char === "/" && source[pos + 1] === "/") {
        const start = pos;
        while (pos < source.length && source[pos] !== "\n") pos++;
        comments.push([start, pos]);
      } else if (char === "/" && source[pos + 1] === "*") {
        const start = pos;
        while (pos < source.length && !source.startsWith("*/", pos)) step();
        pos += 2;
        comments.push([start, Math.min(pos, source.length)]);
      } else if (char === '"' || char === "'") quoted(char);
      else if (char === "`") template();
      else if (stop && char === "{") {
        depth++;
        pos++;
      } else if (stop && char === stop && depth === 0) return;
      else if (stop && char === "}") {
        depth--;
        pos++;
      } else step();
    }
  }

  function quoted(quote: string) {
    const start = line;
    pos++;
    let text = "";
    while (pos < source.length && source[pos] !== quote && source[pos] !== "\n") {
      if (source[pos] === "\\") {
        text += source[pos + 1] ?? "";
        pos += 2;
      } else text += source[pos++];
    }
    pos++;
    out.push({ text, line: start });
  }

  function template() {
    pos++;
    let text = "";
    let start = line;
    const flush = () => {
      if (text) out.push({ text, line: start });
      text = "";
      start = line;
    };
    while (pos < source.length && source[pos] !== "`") {
      if (source[pos] === "\\") {
        text += source[pos + 1] ?? "";
        pos++;
        step();
      } else if (source[pos] === "$" && source[pos + 1] === "{") {
        flush();
        pos += 2;
        code("}");
        pos++;
        start = line;
      } else {
        text += source[pos]!;
        step();
      }
    }
    pos++;
    flush();
  }

  code("");
  return { literals: out, comments };
}

const DELIMITERS = /[\s"'`{}(),;<>=]/;

/**
 * Splits text into class tokens. Nothing inside `[...]` delimits, and neither does the inside of a
 * `(` that follows `-` or `:` (Tailwind's variable form, `h-(--ok-control-md)`). Any other
 * parenthesis is a delimiter, as in code. The depth starts again on each line.
 */
export function classTokens(text: string): string[] {
  const out: string[] = [];
  for (const row of text.split("\n")) {
    let current = "";
    let square = 0;
    let paren = 0;
    const flush = () => {
      if (current) out.push(current);
      current = "";
    };
    for (const char of row) {
      if (square > 0) {
        if (char === "[") square++;
        else if (char === "]") square--;
      } else if (paren > 0) {
        if (char === "(") paren++;
        else if (char === ")") paren--;
      } else if (char === "[") square = 1;
      else if (char === "(" && current.length > 1 && /[-:]$/.test(current)) paren = 1;
      else if (DELIMITERS.test(char)) {
        flush();
        continue;
      }
      current += char;
    }
    flush();
  }
  return out;
}

export type Parsed = {
  /** The variants in front of the utility, as written: `["hover", "data-[state=open]"]`. */
  variants: string[];
  /** The utility with its `!` and its leading `-` taken off: `px-3`, `text-[13px]`. */
  utility: string;
};

/** Separates a token at its top-level colons: what is before the last one are variants. */
export function parseToken(token: string): Parsed {
  const parts: string[] = [];
  let current = "";
  let depth = 0;
  for (const char of token) {
    if (char === "[" || char === "(") depth++;
    else if ((char === "]" || char === ")") && depth > 0) depth--;
    if (char === ":" && depth === 0) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  const last = current
    .replace(/^!/, "")
    .replace(/!$/, "")
    .replace(/^-(?=[a-z[])/, "");
  return { variants: parts, utility: last };
}

export type ClassUse = {
  token: string;
  utility: string;
  variants: string[];
  line: number;
  /** The token is the only one in its string, so it may be a word (`"rounded"`) and not a class. */
  lone: boolean;
};

/** Every class token of every string in a source, with its line. */
export function classUses(source: string): ClassUse[] {
  const out: ClassUse[] = [];
  for (const literal of stringLiterals(source)) {
    let offset = 0;
    const tokens = classTokens(literal.text);
    for (const token of tokens) {
      // A token's line is the literal's line plus the line breaks before it in the literal.
      const at = literal.text.indexOf(token, offset);
      if (at >= 0) offset = at + token.length;
      const line =
        literal.line + (literal.text.slice(0, Math.max(at, 0)).match(/\n/g)?.length ?? 0);
      out.push({ token, ...parseToken(token), line, lone: tokens.length === 1 });
    }
  }
  return out;
}
