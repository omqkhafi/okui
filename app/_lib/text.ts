// SPDX-License-Identifier: Apache-2.0
import type { Nodes } from "mdast";

/** The plain text of a syntax tree node, without markup. */
export function textOf(node: Nodes): string {
  if ("value" in node && typeof node.value === "string" && node.type !== "mdxTextExpression") {
    return node.value;
  }
  return "children" in node ? (node.children as Nodes[]).map(textOf).join("") : "";
}
