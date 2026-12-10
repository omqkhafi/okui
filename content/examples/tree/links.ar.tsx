"use client";

import * as React from "react";

import { Tree, type TreeNode } from "@/components/okui/tree";

const pages: TreeNode[] = [
  {
    value: "getting-started",
    label: "البدء",
    children: [
      { value: "introduction", label: "مقدمة", href: "#introduction" },
      { value: "installation", label: "التثبيت", href: "#installation" },
    ],
  },
  {
    value: "components",
    label: "المكوّنات",
    children: [
      { value: "accordion", label: "الأكورديون", href: "#accordion" },
      { value: "dialog", label: "النافذة", href: "#dialog" },
      { value: "tree", label: "الشجرة", href: "#tree" },
    ],
  },
  { value: "changelog", label: "سجل التغييرات", href: "#changelog" },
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
        aria-label="التوثيق"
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
