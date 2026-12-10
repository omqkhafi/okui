"use client";

import * as React from "react";

import { Tree, type TreeNode } from "@/components/okui/tree";

const pages: TreeNode[] = [
  {
    value: "getting-started",
    label: "Getting started",
    children: [
      { value: "introduction", label: "Introduction", href: "#introduction" },
      { value: "installation", label: "Installation", href: "#installation" },
    ],
  },
  {
    value: "components",
    label: "Components",
    children: [
      { value: "accordion", label: "Accordion", href: "#accordion" },
      { value: "dialog", label: "Dialog", href: "#dialog" },
      { value: "tree", label: "Tree", href: "#tree" },
    ],
  },
  { value: "changelog", label: "Changelog", href: "#changelog" },
];

const links = new Set(["introduction", "installation", "accordion", "dialog", "tree", "changelog"]);

// A navigation tree: `mode="none"`, rows that carry an `href` are links, and `current` marks the
// page you are on with `aria-current="page"`, opens its ancestors and gives it the tab stop. Update
// it when your route changes. Here the click is kept on this page.
export default function TreeLinksExample() {
  const [current, setCurrent] = React.useState("tree");
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="Docs"
        items={pages}
        mode="none"
        current={current}
        onAction={(value, { event }) => {
          if (!links.has(value)) return;
          event?.preventDefault();
          setCurrent(value);
        }}
      />
    </div>
  );
}
