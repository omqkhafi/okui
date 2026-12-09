// SPDX-License-Identifier: Apache-2.0
// The FAQ of a page. A page may have one `## FAQ {/* #faq */}` section: each `###` is a question
// and the text under it is the answer. The section renders as ordinary headings and text, and
// this reads the same syntax tree for the JSON-LD, so the two cannot disagree.
import type { Root, RootContent } from "mdast";
import { visit } from "unist-util-visit";

import { textOf } from "./text";

const FAQ_ID = "faq";

export type FaqItem = { id: string; question: string; answer: string };

const headingId = (node: RootContent): string | undefined =>
  node.type === "heading"
    ? (node.data as { hProperties?: { id?: string } } | undefined)?.hProperties?.id
    : undefined;

/** The questions of a page, in order; empty when the page has no FAQ section. */
export function getFaq(tree: Root, file: string): FaqItem[] {
  const nodes = tree.children;
  const start = nodes.findIndex((node) => node.type === "heading" && headingId(node) === FAQ_ID);
  if (start < 0) return [];
  const section = nodes.slice(start + 1);
  const end = section.findIndex((node) => node.type === "heading" && node.depth <= 2);
  const body = end < 0 ? section : section.slice(0, end);
  if ((nodes[start] as { depth?: number }).depth !== 2) {
    throw new Error(`${file}: the FAQ heading must be an h2`);
  }

  const items: FaqItem[] = [];
  for (const node of body) {
    const id = headingId(node);
    if (node.type === "heading") {
      if (node.depth !== 3 || !id) throw new Error(`${file}: a FAQ holds h3 questions only`);
      items.push({ id, question: textOf(node).trim(), answer: "" });
      continue;
    }
    const current = items.at(-1);
    if (!current) throw new Error(`${file}: text before the first FAQ question`);
    visit(node, (inner) => {
      if (inner.type === "mdxJsxFlowElement" || inner.type === "mdxJsxTextElement") {
        throw new Error(`${file}: a FAQ answer is text, not <${inner.name ?? "a fragment"}>`);
      }
    });
    const text = node.type === "list" ? node.children.map(textOf).join("\n") : textOf(node);
    current.answer = `${current.answer}${current.answer ? "\n" : ""}${text.trim()}`;
  }
  if (items.length === 0) throw new Error(`${file}: the FAQ section has no question`);
  for (const item of items) {
    if (!item.answer) throw new Error(`${file}: FAQ question "${item.question}" has no answer`);
  }
  return items;
}
