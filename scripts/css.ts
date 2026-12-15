// SPDX-License-Identifier: Apache-2.0

export type CssNode =
  | { kind: "decl"; prop: string; value: string }
  | { kind: "statement"; text: string }
  | { kind: "rule"; prelude: string; children: CssNode[] };

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export function parseCss(source: string): CssNode[] {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, "");
  let pos = 0;

  function parseBlock(): CssNode[] {
    const nodes: CssNode[] = [];
    let buffer = "";
    while (pos < css.length) {
      const char = css[pos++];
      if (char === "{") {
        nodes.push({ kind: "rule", prelude: normalize(buffer), children: parseBlock() });
        buffer = "";
      } else if (char === "}") {
        break;
      } else if (char === ";") {
        const text = normalize(buffer);
        buffer = "";
        if (!text) continue;
        if (text.startsWith("@")) {
          nodes.push({ kind: "statement", text });
          continue;
        }
        const colon = text.indexOf(":");
        nodes.push({
          kind: "decl",
          prop: text.slice(0, colon).trim(),
          value: text.slice(colon + 1).trim(),
        });
      } else {
        buffer += char;
      }
    }
    return nodes;
  }

  return parseBlock();
}

export type RegistryCss = { [key: string]: string | RegistryCss };

// The shape the shadcn registry `css` field takes: selectors and at-rules as keys,
// declarations as string values, bodiless statements as empty objects. Sibling rules with the
// same prelude are one block, merged in source order, because a key can only hold one body. The
// same property with two different values in those blocks throws.
export function toRegistryCss(nodes: CssNode[], path = ""): RegistryCss {
  const out: RegistryCss = {};
  const groups = new Map<string, CssNode[]>();
  for (const node of nodes) {
    if (node.kind === "decl") {
      const before = out[node.prop];
      if (typeof before === "string" && before !== node.value)
        throw new Error(
          `${path || "(root)"}: ${node.prop} is declared as "${before}" and as "${node.value}"`,
        );
      out[node.prop] = node.value;
    } else if (node.kind === "statement") out[node.text] = {};
    else {
      // The key is taken at the first block, so the order of the output follows the source.
      const group = groups.get(node.prelude) ?? [];
      if (!groups.has(node.prelude)) out[node.prelude] = {};
      groups.set(node.prelude, [...group, ...node.children]);
    }
  }
  for (const [prelude, children] of groups)
    out[prelude] = toRegistryCss(children, path ? `${path} > ${prelude}` : prelude);
  return out;
}

export function declarations(nodes: CssNode[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const node of nodes) if (node.kind === "decl") out[node.prop] = node.value;
  return out;
}

export function findRule(nodes: CssNode[], prelude: string): CssNode[] {
  for (const node of nodes)
    if (node.kind === "rule" && node.prelude === prelude) return node.children;
  throw new Error(`rule not found: ${prelude}`);
}

export function walkRules(
  nodes: CssNode[],
  visit: (prelude: string, children: CssNode[]) => void,
): void {
  for (const node of nodes) {
    if (node.kind !== "rule") continue;
    visit(node.prelude, node.children);
    walkRules(node.children, visit);
  }
}
