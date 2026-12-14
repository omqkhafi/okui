"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Tree, type TreeCheckStrategy, type TreeNode } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const plan: TreeNode[] = [
  {
    value: "design",
    label: "Design",
    children: [
      { value: "wireframes", label: "Wireframes" },
      { value: "visuals", label: "Visuals" },
    ],
  },
  {
    value: "build",
    label: "Build",
    children: [
      { value: "api", label: "API" },
      { value: "app", label: "App" },
    ],
  },
];

const strategies: TreeCheckStrategy[] = ["leaf", "trunk", "branch", "independent"];

// `checkStrategy` decides which rows the checked list names: the checked leaves, the outermost fully
// checked rows, every fully checked row, or each row on its own with no cascade. The same checks
// are reported four ways; try checking Design.
export default function TreeCheckStrategyExample() {
  const outcome = useOutcome(); // @outcome
  const [strategy, setStrategy] = React.useState<TreeCheckStrategy>("leaf");
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {strategies.map((name) => (
          <Button
            key={name}
            size="sm"
            variant={name === strategy ? "default" : "secondary"}
            onClick={() => setStrategy(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <Tree
        key={strategy}
        aria-label="Plan"
        items={plan}
        checkable
        mode="none"
        checkStrategy={strategy}
        defaultChecked={["wireframes", "visuals"]}
        onCheckedChange={outcome} // @outcome
        defaultExpanded={["design", "build"]}
      />
    </div>
  );
}
