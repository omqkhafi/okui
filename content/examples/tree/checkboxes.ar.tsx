"use client";

import { Tree, type TreeNode } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const stack: TreeNode[] = [
  {
    value: "frontend",
    label: "الواجهة الأمامية",
    children: [
      { value: "react", label: "React" },
      { value: "vue", label: "Vue" },
      { value: "svelte", label: "Svelte" },
    ],
  },
  {
    value: "backend",
    label: "الخادم",
    children: [
      { value: "node", label: "Node" },
      {
        value: "databases",
        label: "قواعد البيانات",
        children: [
          { value: "postgres", label: "Postgres" },
          { value: "sqlite", label: "SQLite" },
        ],
      },
    ],
  },
];

// `checkable` gives every row a checkbox that is kept apart from the selection. Checking a branch
// checks everything in it, and a branch with only some of it checked is mixed. Space checks the
// focused row. With `mode="none"` a press only checks, and the list holds the checked leaves.
export default function TreeCheckboxesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="التقنيات"
        items={stack}
        checkable
        mode="none"
        defaultChecked={["react", "postgres"]}
        onCheckedChange={outcome} // @outcome
        defaultExpanded={["frontend", "backend", "databases"]}
      />
    </div>
  );
}
