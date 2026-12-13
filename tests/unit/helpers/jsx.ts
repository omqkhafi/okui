// SPDX-License-Identifier: Apache-2.0

// A small JSX reader for the agent contract test. The repository ships no parser a test may import
// (TypeScript 7 has no script API), so this reads exactly what the contract needs: every JSX element
// in a file, with its tag, its attributes, its children and the line it starts on. It is not a
// JavaScript parser. It skips comments, strings, template literals and regular expressions, tells a
// type argument (`useRef<T>(`) from an element, and throws on anything it cannot read, so a
// misreading fails loudly instead of hiding an element.

export type Attr = {
  name: string;
  /** `none` for a bare attribute, `string` for `a="x"`, `expr` for `a={x}`, `element` for `a=<X />`. */
  kind: "none" | "string" | "expr" | "element" | "spread";
  /** The text between the quotes or braces, as written. */
  source: string;
  /** Elements written inside the value, such as `render={<a />}`. */
  elements: Element[];
};

export type Child =
  | { type: "text"; text: string }
  | { type: "expr"; source: string; elements: Element[] }
  | { type: "element"; element: Element };

export type Element = {
  /** `div`, `Button`, `Menu.Item`; empty for a fragment. */
  tag: string;
  attrs: Attr[];
  children: Child[];
  selfClosing: boolean;
  /** 1-based line of the `<`. */
  line: number;
};

const IDENT = /[A-Za-z0-9_$]/;
const START = /[A-Za-z_$]/;
// A `/` after one of these starts a regular expression; after anything else it divides.
const BEFORE_REGEX = new Set([
  "",
  "(",
  ",",
  "=",
  ":",
  "[",
  "!",
  "&",
  "|",
  "?",
  "{",
  "}",
  ";",
  "+",
  "-",
  "*",
  "%",
  "<",
  ">",
  "~",
  "^",
]);
// A `<` after one of these words starts an element, not a comparison or a type argument.
const BEFORE_ELEMENT = new Set([
  "return",
  "default",
  "case",
  "else",
  "yield",
  "await",
  "typeof",
  "void",
  "in",
  "of",
  "throw",
  "do",
]);

class Reader {
  pos = 0;
  constructor(readonly src: string) {}

  line(at: number): number {
    let n = 1;
    for (let i = 0; i < at; i++) if (this.src.charCodeAt(i) === 10) n++;
    return n;
  }

  fail(message: string): never {
    throw new Error(`jsx: ${message} at line ${this.line(this.pos)}`);
  }

  /** Skips white space and comments, which may sit between attributes. */
  skipSpace() {
    for (;;) {
      while (this.pos < this.src.length && /\s/.test(this.src[this.pos]!)) this.pos++;
      if (this.src.startsWith("//", this.pos)) {
        while (this.pos < this.src.length && this.src[this.pos] !== "\n") this.pos++;
      } else if (this.src.startsWith("/*", this.pos)) {
        const end = this.src.indexOf("*/", this.pos + 2);
        this.pos = end < 0 ? this.src.length : end + 2;
      } else return;
    }
  }

  /** At `<` after a tag name: skips type arguments, as in `<Primitive<Payload> />`. */
  skipTypeArguments() {
    if (this.src[this.pos] !== "<") return;
    let depth = 0;
    while (this.pos < this.src.length) {
      const char = this.src[this.pos++];
      if (char === "<") depth++;
      else if (char === ">" && this.src[this.pos - 2] !== "=" && --depth === 0) return;
    }
  }

  /** At a quote: moves past the string. */
  skipString() {
    const quote = this.src[this.pos]!;
    this.pos++;
    while (this.pos < this.src.length && this.src[this.pos] !== quote) {
      if (this.src[this.pos] === "\\") this.pos++;
      this.pos++;
    }
    this.pos++;
  }

  /** At a backtick: moves past the template, reading the code in each `${}`. */
  skipTemplate(into: Element[]) {
    this.pos++;
    while (this.pos < this.src.length && this.src[this.pos] !== "`") {
      const char = this.src[this.pos]!;
      if (char === "\\") this.pos += 2;
      else if (char === "$" && this.src[this.pos + 1] === "{") {
        this.pos += 2;
        this.code(into, "}");
        this.pos++;
      } else this.pos++;
    }
    this.pos++;
  }

  skipRegex() {
    this.pos++;
    let inClass = false;
    while (this.pos < this.src.length) {
      const char = this.src[this.pos]!;
      if (char === "\\") this.pos++;
      else if (char === "[") inClass = true;
      else if (char === "]") inClass = false;
      else if (char === "/" && !inClass) break;
      this.pos++;
    }
    this.pos++;
  }

  /**
   * Reads code up to an unmatched `stop` character (not consumed), or to the end of the file for an
   * empty stop. Every element met on the way is pushed to `into`; elements nested inside it are
   * reached through its children and attributes.
   */
  code(into: Element[], stop: string) {
    let depth = 0;
    let last = "";
    let word = "";
    while (this.pos < this.src.length) {
      const char = this.src[this.pos]!;
      const next = this.src[this.pos + 1];
      if (char === "/" && next === "/") {
        while (this.pos < this.src.length && this.src[this.pos] !== "\n") this.pos++;
        continue;
      }
      if (char === "/" && next === "*") {
        const end = this.src.indexOf("*/", this.pos + 2);
        this.pos = end < 0 ? this.src.length : end + 2;
        continue;
      }
      if (char === '"' || char === "'") {
        this.skipString();
        last = char;
        word = "";
        continue;
      }
      if (char === "`") {
        this.skipTemplate(into);
        last = "`";
        word = "";
        continue;
      }
      if (char === "/" && (BEFORE_REGEX.has(last) || BEFORE_ELEMENT.has(word))) {
        this.skipRegex();
        last = "/";
        word = "";
        continue;
      }
      if (char === "<" && this.startsElement(last, word)) {
        into.push(this.element());
        last = ">";
        word = "";
        continue;
      }
      if (stop !== "" && char === stop && depth === 0) return;
      if (char === "{" || char === "(" || char === "[") depth++;
      if (char === "}" || char === ")" || char === "]") depth--;
      if (/\s/.test(char)) {
        this.pos++;
        continue;
      }
      if (IDENT.test(char)) word = IDENT.test(last) ? word + char : char;
      else word = "";
      last = char;
      this.pos++;
    }
    if (stop !== "") this.fail(`missing ${stop}`);
  }

  /** Whether the `<` at the cursor opens an element, as opposed to a comparison or a type argument. */
  startsElement(last: string, word: string): boolean {
    const next = this.src[this.pos + 1] ?? "";
    if (next !== ">" && !START.test(next)) return false;
    const adjacent = this.pos > 0 && IDENT.test(this.src[this.pos - 1]!);
    if (adjacent) return false;
    if (IDENT.test(last) && !BEFORE_ELEMENT.has(word)) return false;
    if (last === ")" || last === "]") return false;
    if (last === ">" && this.src[this.pos - 1] !== ">") {
      // `=>` is an arrow; any other `>` ends a type argument or an element.
      const before = this.src.slice(0, this.pos).trimEnd();
      if (!before.endsWith("=>")) return false;
    }
    if (next === ">") return true;
    // `<T,>(` and `<T extends X>(` open a generic function, and `<T>(` a generic function type.
    const head = /^<([A-Za-z_$][\w$.:-]*)\s*(,|extends\s|>\s*\()/.exec(
      this.src.slice(this.pos, this.pos + 200),
    );
    return head === null;
  }

  /** At `<`: reads one element with its children. */
  element(): Element {
    const start = this.pos;
    this.pos++;
    let tag = "";
    while (this.pos < this.src.length && /[\w$.:-]/.test(this.src[this.pos]!))
      tag += this.src[this.pos++];
    this.skipTypeArguments();
    const element: Element = {
      tag,
      attrs: [],
      children: [],
      selfClosing: false,
      line: this.line(start),
    };
    for (;;) {
      this.skipSpace();
      const char = this.src[this.pos];
      if (char === undefined) this.fail(`unterminated <${tag}`);
      if (char === "/" && this.src[this.pos + 1] === ">") {
        this.pos += 2;
        element.selfClosing = true;
        return element;
      }
      if (char === ">") {
        this.pos++;
        break;
      }
      element.attrs.push(this.attr());
    }
    this.children(element);
    return element;
  }

  attr(): Attr {
    if (this.src[this.pos] === "{") {
      // `{...props}`
      this.pos++;
      const elements: Element[] = [];
      const from = this.pos;
      this.code(elements, "}");
      const source = this.src.slice(from, this.pos).replace(/^\s*\.\.\./, "");
      this.pos++;
      return { name: "...", kind: "spread", source, elements };
    }
    let name = "";
    while (this.pos < this.src.length && /[\w$:.-]/.test(this.src[this.pos]!))
      name += this.src[this.pos++];
    if (name === "")
      this.fail(`unreadable attribute near "${this.src.slice(this.pos, this.pos + 20)}"`);
    this.skipSpace();
    if (this.src[this.pos] !== "=") return { name, kind: "none", source: "", elements: [] };
    this.pos++;
    this.skipSpace();
    const char = this.src[this.pos];
    if (char === '"' || char === "'") {
      const from = this.pos + 1;
      this.skipString();
      return { name, kind: "string", source: this.src.slice(from, this.pos - 1), elements: [] };
    }
    if (char === "{") {
      this.pos++;
      const elements: Element[] = [];
      const from = this.pos;
      this.code(elements, "}");
      const source = this.src.slice(from, this.pos).trim();
      this.pos++;
      return { name, kind: "expr", source, elements };
    }
    if (char === "<") {
      const inner = this.element();
      return { name, kind: "element", source: "", elements: [inner] };
    }
    return this.fail(`unreadable value of ${name}`);
  }

  children(parent: Element) {
    let text = "";
    const flush = () => {
      if (text.trim() !== "") parent.children.push({ type: "text", text: text.trim() });
      text = "";
    };
    while (this.pos < this.src.length) {
      const char = this.src[this.pos]!;
      if (char === "{") {
        flush();
        this.pos++;
        const elements: Element[] = [];
        const from = this.pos;
        this.code(elements, "}");
        const source = this.src.slice(from, this.pos).trim();
        this.pos++;
        // `{/* comment */}` is nothing.
        if (source !== "" && !/^\/\*[\s\S]*\*\/$/.test(source))
          parent.children.push({ type: "expr", source, elements });
        continue;
      }
      if (char === "<") {
        flush();
        if (this.src[this.pos + 1] === "/") {
          const end = this.src.indexOf(">", this.pos);
          const closing = this.src.slice(this.pos + 2, end).trim();
          if (closing !== parent.tag)
            this.fail(`</${closing}> closes <${parent.tag}> opened at line ${parent.line}`);
          this.pos = end + 1;
          return;
        }
        parent.children.push({ type: "element", element: this.element() });
        continue;
      }
      text += char;
      this.pos++;
    }
    this.fail(`<${parent.tag}> opened at line ${parent.line} is never closed`);
  }
}

/** Every element written in the file, outermost first, nested ones reachable through `walk`. */
export function readJsx(source: string): Element[] {
  const reader = new Reader(source);
  const found: Element[] = [];
  reader.code(found, "");
  return found;
}

/** Every element in the file, nested ones included, in source order. */
export function allElements(source: string): Placed[] {
  const out: Placed[] = [];
  const visit = (element: Element, parent: Element | undefined, via: string | undefined) => {
    out.push(Object.assign(element, { parent, via }) as Placed);
    for (const attr of element.attrs)
      for (const inner of attr.elements) visit(inner, element, attr.name);
    for (const child of element.children) {
      if (child.type === "element") visit(child.element, element, undefined);
      if (child.type === "expr")
        for (const inner of child.elements) visit(inner, element, undefined);
    }
  };
  for (const element of readJsx(source)) visit(element, undefined, undefined);
  return out.sort((a, b) => a.line - b.line);
}

/** An element together with where it sits: the element it is written inside, and the attribute if any. */
export type Placed = Element & { parent: Element | undefined; via: string | undefined };

export function attr(element: Element, name: string): Attr | undefined {
  return element.attrs.find((a) => a.name === name);
}
