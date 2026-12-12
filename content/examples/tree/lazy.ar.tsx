"use client";

import * as React from "react";

import { Tree, type TreeNode } from "@/components/okui/tree";

// An empty `children` makes a branch whose children load when it first opens.
const tables: TreeNode[] = [
  { value: "users", label: "المستخدمون", children: [] },
  { value: "orders", label: "الطلبات", children: [] },
  { value: "archive", label: "الأرشيف", children: [] },
];

let archiveAsked = false;

async function fetchChildren(value: string, signal: AbortSignal): Promise<TreeNode[]> {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 800);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
  if (value === "archive" && !archiveAsked) {
    archiveAsked = true;
    throw new Error("Network error");
  }
  return Array.from({ length: 3 }, (_, index) => ({
    value: `${value}/${index + 1}`,
    label: `سجل ${index + 1}.json`,
  }));
}

function withChildren(nodes: TreeNode[], value: string, children: TreeNode[]): TreeNode[] {
  return nodes.map((node) =>
    node.value === value
      ? { ...node, children }
      : node.children
        ? { ...node, children: withChildren(node.children, value, children) }
        : node,
  );
}

// `loadChildren` runs the first time a branch opens while it has none. The arrow turns into a
// spinner, the branch opens once the Promise resolves, and a rejection shows a retry arrow: open it
// again to try again. `archive` fails on its first try. Opening it again while it loads cancels it.
export default function TreeLazyExample() {
  const [items, setItems] = React.useState(tables);
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="قاعدة البيانات"
        items={items}
        icons
        loadChildren={async (value, { signal }) => {
          const children = await fetchChildren(value, signal);
          setItems((current) => withChildren(current, value, children));
        }}
      />
    </div>
  );
}
