// SPDX-License-Identifier: Apache-2.0
//
// A Markdown reader for text that is still being written, such as the reply of a model. It reads
// the common subset (headings, paragraphs, lists, tasks, quotes, fenced code, tables, rules, and
// emphasis, strikethrough, code, links) and nothing else: raw HTML is never read as HTML and a link
// whose address is not safe is only text. It never throws, whatever it is given, and every prefix
// of a document has a reading: while `streaming`, the last block is read as if the writer had
// closed what is open, so an unfinished `**bold`, a fence or a half-typed link never shows its
// markers and never flashes as plain text.

export type MarkdownInline =
  | { type: "text"; value: string }
  | { type: "strong"; children: MarkdownInline[] }
  | { type: "em"; children: MarkdownInline[] }
  | { type: "del"; children: MarkdownInline[] }
  | { type: "code"; value: string }
  /** `href` is `null` when the address is not safe: show the children as text. */
  | { type: "link"; href: string | null; children: MarkdownInline[] }
  | { type: "break" };

export type MarkdownAlign = "start" | "center" | "end" | null;

export type MarkdownListItem = {
  /** `true` or `false` for a task (`[x]`, `[ ]`), `null` for an ordinary item. */
  checked: boolean | null;
  children: MarkdownBlock[];
};

export type MarkdownBlock = { source: string } & (
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; children: MarkdownInline[] }
  | { type: "paragraph"; children: MarkdownInline[] }
  /** `complete` is `false` for a fence that has not been closed yet. */
  | { type: "code"; language: string; info: string; value: string; complete: boolean }
  | { type: "blockquote"; children: MarkdownBlock[] }
  | { type: "list"; ordered: boolean; start: number; items: MarkdownListItem[] }
  | {
      type: "table";
      align: MarkdownAlign[];
      header: MarkdownInline[][];
      rows: MarkdownInline[][][];
    }
  | { type: "rule" }
);

export type ParseOptions = {
  /** The text is still arriving: read the last block as if what is open were closed. */
  streaming?: boolean;
};

// ---------------------------------------------------------------------------------------------
// Addresses

/** The address a link may lead to, or `null`. Only web, mail and phone addresses and relative ones. */
export function safeHref(raw: string): string | null {
  const url = raw.trim().replace(/^<|>$/g, "");
  if (!url) return null;
  // Control characters and spaces hide a scheme from a reader ("java\tscript:").
  for (const char of url) {
    const code = char.codePointAt(0) ?? 0;
    if (code <= 0x20 || (code >= 0x7f && code <= 0x9f)) return null;
  }
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
  if (url.startsWith("//")) return null;
  if (/^(\/|#|\?|\.\/|\.\.\/)/.test(url)) return url;
  // A bare relative path such as "docs/page".
  return /^[\w.~%-]/.test(url) ? url : null;
}

/** `true` for an address that leaves the page. */
export function isExternalHref(href: string): boolean {
  return /^https?:/i.test(href);
}

// ---------------------------------------------------------------------------------------------
// Inline

type Delim = {
  type: "delim";
  char: "*" | "_" | "~";
  count: number;
  original: number;
  canOpen: boolean;
  canClose: boolean;
};
type Node = MarkdownInline | Delim;

const isSpace = (char: string) => char === "" || /\s/u.test(char);
const isPunct = (char: string) => char !== "" && /[\p{P}\p{S}]/u.test(char);
const ESCAPABLE = /[!-/:-@[-`{-~]/;

function textNode(value: string): MarkdownInline {
  return { type: "text", value };
}

/** The end of the bracketed text that starts at `open`, or -1. Brackets nest; a backslash escapes. */
function closingBracket(src: string, open: number): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const char = src[i];
    if (char === "\\") i++;
    else if (char === "`") {
      // A code span hides the brackets in it.
      let n = 0;
      while (src[i + n] === "`") n++;
      const end = src.indexOf("`".repeat(n), i + n);
      if (end !== -1) i = end + n - 1;
      else i += n - 1;
    } else if (char === "[") depth++;
    else if (char === "]" && --depth === 0) return i;
  }
  return -1;
}

/** `(address "title")` after a closing bracket: the address and where it ends, or a reason it did not. */
function linkTarget(src: string, from: number): { url: string; end: number } | "open" | null {
  if (src[from] !== "(") return null;
  let depth = 0;
  for (let i = from; i < src.length; i++) {
    const char = src[i];
    if (char === "\\") i++;
    else if (char === "(") depth++;
    else if (char === ")" && --depth === 0) {
      const inside = src.slice(from + 1, i).trim();
      // The address ends at the first space; what follows is a title.
      const url = inside.startsWith("<")
        ? inside.slice(1, inside.indexOf(">") === -1 ? undefined : inside.indexOf(">"))
        : (inside.split(/\s+/)[0] ?? "");
      return { url, end: i + 1 };
    }
  }
  return "open";
}

function flanking(before: string, after: string, char: "*" | "_" | "~") {
  const left = !isSpace(after) && (!isPunct(after) || isSpace(before) || isPunct(before));
  const right = !isSpace(before) && (!isPunct(before) || isSpace(after) || isPunct(after));
  if (char === "_") {
    return {
      canOpen: left && (!right || isPunct(before)),
      canClose: right && (!left || isPunct(after)),
    };
  }
  return { canOpen: left, canClose: right };
}

function tokenize(src: string, final: boolean): Node[] {
  const nodes: Node[] = [];
  let text = "";
  const flush = () => {
    if (text) nodes.push(textNode(text));
    text = "";
  };

  for (let i = 0; i < src.length;) {
    const char = src[i] as string;

    if (char === "\\") {
      const next = src[i + 1] ?? "";
      if (next === "\n") {
        flush();
        nodes.push({ type: "break" });
        i += 2;
      } else if (ESCAPABLE.test(next)) {
        text += next;
        i += 2;
      } else {
        text += char;
        i++;
      }
      continue;
    }

    if (char === "`") {
      let n = 0;
      while (src[i + n] === "`") n++;
      const fence = "`".repeat(n);
      let end = i + n;
      let found = -1;
      while ((end = src.indexOf(fence, end)) !== -1) {
        if (src[end + n] !== "`" && src[end - 1] !== "`") {
          found = end;
          break;
        }
        while (src[end] === "`") end++;
      }
      if (found !== -1 || (!final && i + n < src.length)) {
        flush();
        let value = src.slice(i + n, found === -1 ? undefined : found).replace(/\n/g, " ");
        if (value.length > 2 && value.startsWith(" ") && value.endsWith(" ") && value.trim()) {
          value = value.slice(1, -1);
        }
        nodes.push({ type: "code", value });
        i = found === -1 ? src.length : found + n;
      } else if (!final) {
        // A backtick that has nothing after it yet.
        i += n;
      } else {
        text += fence;
        i += n;
      }
      continue;
    }

    if (char === "[" || (char === "!" && src[i + 1] === "[")) {
      const open = char === "[" ? i : i + 1;
      const close = closingBracket(src, open);
      if (close !== -1) {
        const target = linkTarget(src, close + 1);
        if (target && target !== "open") {
          flush();
          const label = src.slice(open + 1, close);
          const children = parseInline(label || target.url, true);
          nodes.push({ type: "link", href: safeHref(target.url), children });
          i = target.end;
          continue;
        }
        if (target === "open" && !final) {
          // `[text](https://exa`: the text, until the address is there.
          flush();
          nodes.push(...parseInline(src.slice(open + 1, close), true));
          i = src.length;
          continue;
        }
      } else if (!final) {
        // `[text` with no closing bracket yet.
        i = open + 1;
        continue;
      }
      text += char;
      i++;
      continue;
    }

    if (char === "<") {
      const auto = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(src.slice(i));
      if (auto?.[1]) {
        flush();
        nodes.push({
          type: "link",
          href: safeHref(auto[1]),
          children: [textNode(auto[1])],
        });
        i += auto[0].length;
        continue;
      }
    }

    if (
      char === "h" &&
      /^https?:\/\//i.test(src.slice(i, i + 8)) &&
      !/[\p{L}\p{N}]/u.test(src[i - 1] ?? "")
    ) {
      const match = /^https?:\/\/[^\s<]+/i.exec(src.slice(i));
      if (match) {
        let url = match[0];
        // Punctuation that ends a sentence is not part of the address.
        for (;;) {
          const last = url[url.length - 1] ?? "";
          if (/[.,;:!?'"*_~]/.test(last)) url = url.slice(0, -1);
          else if (
            last === ")" &&
            (url.match(/\(/g)?.length ?? 0) < (url.match(/\)/g)?.length ?? 0)
          )
            url = url.slice(0, -1);
          else break;
        }
        if (url.length > 8) {
          flush();
          nodes.push({ type: "link", href: safeHref(url), children: [textNode(url)] });
          i += url.length;
          continue;
        }
      }
    }

    if (char === "*" || char === "_" || char === "~") {
      let n = 0;
      while (src[i + n] === char) n++;
      const before = src[i - 1] ?? "";
      const after = src[i + n] ?? "";
      // Strikethrough is two tildes, and only two.
      if (char === "~" && n !== 2) {
        // While text arrives a single tilde at the end may be the start of two.
        if (!final && n === 1 && i + n >= src.length) {
          i += n;
          continue;
        }
        text += char.repeat(n);
        i += n;
        continue;
      }
      flush();
      nodes.push({ type: "delim", char, count: n, original: n, ...flanking(before, after, char) });
      i += n;
      continue;
    }

    if (char === "\n") {
      const hard = / {2,}$/.test(text);
      if (hard) {
        text = text.replace(/ +$/, "");
        flush();
        nodes.push({ type: "break" });
      } else {
        text = text.replace(/ +$/, "") + " ";
      }
      i++;
      // The next line starts without its indent.
      while (src[i] === " " || src[i] === "\t") i++;
      continue;
    }

    text += char;
    i++;
  }
  flush();
  return nodes;
}

function wrap(char: Delim["char"], size: number, children: Node[]): MarkdownInline {
  const kids = children as MarkdownInline[];
  if (char === "~") return { type: "del", children: kids };
  return size >= 2 ? { type: "strong", children: kids } : { type: "em", children: kids };
}

function resolveEmphasis(nodes: Node[], final: boolean): MarkdownInline[] {
  const list = nodes.slice();
  for (let closer = 0; closer < list.length; closer++) {
    const close = list[closer];
    if (!close || close.type !== "delim" || !close.canClose) continue;
    let matched = false;
    for (let open = closer - 1; open >= 0 && !matched; open--) {
      const start = list[open];
      if (!start || start.type !== "delim" || start.char !== close.char || !start.canOpen) continue;
      // The rule of three: a run that can both open and close does not pair up when the sums of
      // their lengths would make it ambiguous.
      if (
        (start.canClose || close.canOpen) &&
        (start.original + close.original) % 3 === 0 &&
        !(start.original % 3 === 0 && close.original % 3 === 0)
      ) {
        continue;
      }
      if (close.char === "~" && (start.count < 2 || close.count < 2)) continue;
      const use = close.char === "~" ? 2 : start.count >= 2 && close.count >= 2 ? 2 : 1;
      const inner = list.slice(open + 1, closer);
      const node = wrap(close.char, use, inner);
      start.count -= use;
      close.count -= use;
      list.splice(open + 1, closer - open - 1, node);
      if (start.count === 0) list.splice(list.indexOf(start), 1);
      const at = list.indexOf(close);
      if (close.count === 0) list.splice(at, 1);
      // The loop moves on from here: a closer that still has characters is looked at again.
      closer = at - 1;
      matched = true;
    }
  }

  // What is left over. While text is still arriving an opener that has text after it is closed at
  // the end, and one that has none is dropped; otherwise a leftover is just its characters.
  if (!final) {
    for (let index = list.length - 1; index >= 0; index--) {
      const node = list[index];
      if (!node || node.type !== "delim") continue;
      const rest = list.slice(index + 1);
      if (node.canOpen && rest.length > 0 && !(node.char === "~" && node.count < 2)) {
        let size = node.count;
        let inner: MarkdownInline[] = flatten(rest);
        while (size > 0) {
          const use = node.char === "~" ? 2 : size >= 2 ? 2 : 1;
          inner = [wrap(node.char, use, inner)];
          size -= use;
        }
        list.splice(index, list.length - index, ...inner);
      } else if (rest.length === 0) {
        list.splice(index, 1);
      }
    }
  }
  return flatten(list);
}

function flatten(list: Node[]): MarkdownInline[] {
  const out: MarkdownInline[] = [];
  for (const node of list) {
    const item: MarkdownInline =
      node.type === "delim" ? textNode(node.char.repeat(node.count)) : node;
    const last = out[out.length - 1];
    if (item.type === "text" && last?.type === "text") last.value += item.value;
    else if (item.type === "text" && item.value === "") continue;
    else out.push(item);
  }
  return out;
}

/** Inline Markdown. `final` is `false` while the end of the text is still arriving. */
export function parseInline(src: string, final = true): MarkdownInline[] {
  return resolveEmphasis(tokenize(src, final), final);
}

// ---------------------------------------------------------------------------------------------
// Blocks

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*(.*)$/;
const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}>/;
const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])(?:[ \t]+(.*)|[ \t]*)$/;
const DELIMITER_ROW = /^ *\|? *:?-+:? *(?:\| *:?-+:? *)*\|? *$/;

const blank = (line: string | undefined) => line === undefined || line.trim() === "";
const indentOf = (line: string) => /^[ \t]*/.exec(line)?.[0].replace(/\t/g, "    ").length ?? 0;

function splitRow(line: string): string[] {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1);
  const cells: string[] = [];
  let cell = "";
  for (let i = 0; i < row.length; i++) {
    const char = row[i] as string;
    if (char === "\\" && row[i + 1] === "|") {
      cell += "|";
      i++;
    } else if (char === "`") {
      // A pipe inside a code span stays in the cell.
      const end = row.indexOf("`", i + 1);
      const stop = end === -1 ? row.length - 1 : end;
      cell += row.slice(i, stop + 1).replace(/\\\|/g, "|");
      i = stop;
    } else if (char === "|") {
      cells.push(cell.trim());
      cell = "";
    } else cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

function startsBlock(line: string, interruptsParagraph = true): boolean {
  if (FENCE.test(line) || QUOTE.test(line) || RULE.test(line)) return true;
  const heading = HEADING.exec(line);
  if (heading && (heading[2] !== undefined || /^ {0,3}#{1,6}\s*$/.test(line))) {
    return /^ {0,3}#{1,6}(\s|$)/.test(line);
  }
  const item = ITEM.exec(line);
  if (item && interruptsParagraph) {
    // An ordered item interrupts a paragraph only when it starts at 1, and an empty one never does.
    const ordered = /\d/.test(item[2] ?? "");
    return item[3] !== undefined && item[3] !== "" && (!ordered || /^0*1[.)]$/.test(item[2] ?? ""));
  }
  return false;
}

function parseLines(lines: string[], streaming: boolean): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let i = 0;
  const restIsBlank = (from: number) => lines.slice(from).every((line) => blank(line));

  while (i < lines.length) {
    const line = lines[i] as string;
    if (blank(line)) {
      i++;
      continue;
    }
    const first = i;
    const live = (end: number) => streaming && restIsBlank(end);
    const source = (end: number) => lines.slice(first, end).join("\n");

    const fence = FENCE.exec(line);
    if (fence?.[1] && !(fence[1].startsWith("`") && (fence[2] ?? "").includes("`"))) {
      const marker = fence[1];
      const body: string[] = [];
      const indent = indentOf(line);
      let closed = false;
      i++;
      while (i < lines.length) {
        const current = lines[i] as string;
        const closing = new RegExp(
          `^ {0,3}${marker[0] === "~" ? "~" : "`"}{${marker.length},}[ \\t]*$`,
        );
        if (closing.test(current)) {
          closed = true;
          i++;
          break;
        }
        body.push(current.replace(new RegExp(`^ {0,${Math.min(indent, 3)}}`), ""));
        i++;
      }
      const info = (fence[2] ?? "").trim();
      blocks.push({
        type: "code",
        language: (info.split(/\s+/)[0] ?? "").toLowerCase(),
        info,
        value: body.join("\n"),
        complete: closed,
        source: source(i),
      });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading?.[1] && /^ {0,3}#{1,6}(\s|$)/.test(line)) {
      i++;
      blocks.push({
        type: "heading",
        level: heading[1].length as 1 | 2 | 3 | 4 | 5 | 6,
        children: parseInline((heading[2] ?? "").trim(), !live(i)),
        source: source(i),
      });
      continue;
    }

    if (RULE.test(line)) {
      i++;
      blocks.push({ type: "rule", source: source(i) });
      continue;
    }

    if (QUOTE.test(line)) {
      const inner: string[] = [];
      while (i < lines.length) {
        const current = lines[i] as string;
        if (QUOTE.test(current)) inner.push(current.replace(/^ {0,3}> ?/, ""));
        else if (!blank(current) && !startsBlock(current) && inner.length && !blank(inner.at(-1))) {
          // A line that continues the paragraph of the quote, without its `>`.
          inner.push(current);
        } else break;
        i++;
      }
      blocks.push({
        type: "blockquote",
        children: parseLines(inner, live(i)),
        source: source(i),
      });
      continue;
    }

    const item = ITEM.exec(line);
    if (item) {
      const ordered = /\d/.test(item[2] ?? "");
      const start = ordered ? Number.parseInt(item[2] ?? "1", 10) : 1;
      const items: MarkdownListItem[] = [];
      const bodies: string[][] = [];
      while (i < lines.length) {
        const current = lines[i] as string;
        const head = ITEM.exec(current);
        if (!head || /\d/.test(head[2] ?? "") !== ordered || indentOf(current) > 3) break;
        const width = (head[1]?.length ?? 0) + (head[2]?.length ?? 0) + 1;
        const body = [head[3] ?? ""];
        i++;
        while (i < lines.length) {
          const next = lines[i] as string;
          if (blank(next)) {
            // A blank line belongs to the item when what follows is indented under it.
            let j = i;
            while (j < lines.length && blank(lines[j])) j++;
            const after = lines[j];
            if (
              after !== undefined &&
              indentOf(after) >= Math.min(width, 2) &&
              !ITEM_SIBLING(after, ordered)
            ) {
              body.push("");
              i++;
              continue;
            }
            break;
          }
          const indent = indentOf(next);
          if (indent >= Math.min(width, 2) && indent > 0) {
            body.push(next.slice(Math.min(indent, Math.min(width, 2))));
            i++;
          } else if (!ITEM.test(next) && !startsBlock(next) && !blank(body.at(-1))) {
            // A paragraph that continues on the next line without its indent.
            body.push(next);
            i++;
          } else break;
        }
        bodies.push(body);
      }
      bodies.forEach((body, index) => {
        let content = body.join("\n");
        let checked: boolean | null = null;
        const task = /^\[([ xX])\](?:\s+|$)/.exec(content);
        if (task) {
          checked = task[1] !== " ";
          content = content.slice(task[0].length);
        }
        const lastItem = index === bodies.length - 1;
        items.push({
          checked,
          children: parseLines(content.split("\n"), streaming && lastItem && restIsBlank(i)),
        });
      });
      blocks.push({ type: "list", ordered, start, items, source: source(i) });
      continue;
    }

    // A table: a row of headings, then a row of dashes with as many cells.
    const next = lines[i + 1];
    if (
      line.includes("|") &&
      next !== undefined &&
      DELIMITER_ROW.test(next) &&
      next.includes("-")
    ) {
      const header = splitRow(line);
      const marks = splitRow(next);
      if (header.length === marks.length && (next.includes("|") || header.length === 1)) {
        const align: MarkdownAlign[] = marks.map((mark) =>
          mark.startsWith(":") && mark.endsWith(":")
            ? "center"
            : mark.endsWith(":")
              ? "end"
              : mark.startsWith(":")
                ? "start"
                : null,
        );
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && !blank(lines[i]) && !startsBlock(lines[i] as string)) {
          const cells = splitRow(lines[i] as string);
          // A row is exactly as wide as the header: short rows are filled, long ones cut.
          rows.push(Array.from({ length: header.length }, (_, cell) => cells[cell] ?? ""));
          i++;
        }
        const writing = live(i);
        blocks.push({
          type: "table",
          align,
          header: header.map((cell) => parseInline(cell, true)),
          rows: rows.map((row, index) =>
            row.map((cell) => parseInline(cell, !(writing && index === rows.length - 1))),
          ),
          source: source(i),
        });
        continue;
      }
    }

    // A paragraph runs to a blank line or the start of another block.
    const text: string[] = [line];
    i++;
    while (i < lines.length && !blank(lines[i]) && !startsBlock(lines[i] as string)) {
      text.push(lines[i] as string);
      i++;
    }
    blocks.push({
      type: "paragraph",
      children: parseInline(text.join("\n").trim(), !live(i)),
      source: source(i),
    });
  }
  return blocks;
}

function ITEM_SIBLING(line: string, ordered: boolean): boolean {
  const head = ITEM.exec(line);
  return (
    !!head && indentOf(line) <= 3 && /\d/.test(head[2] ?? "") === ordered && indentOf(line) < 2
  );
}

/**
 * The blocks of a Markdown text. With `streaming` the text is still arriving, so the last block is
 * read as if what is open in it were closed.
 */
export function parseMarkdown(text: string, options: ParseOptions = {}): MarkdownBlock[] {
  try {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    return parseLines(lines, options.streaming === true);
  } catch {
    // A reader that fails must not take the page with it: the text is shown as it is.
    return [{ type: "paragraph", children: [textNode(text)], source: text }];
  }
}
