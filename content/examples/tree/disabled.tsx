"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { Tree, type TreeNode } from "@/components/okui/tree";

const plans: TreeNode[] = [
  {
    value: "plans",
    label: "Plans",
    children: [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
      { value: "enterprise", label: "Enterprise", disabled: true },
    ],
  },
  {
    value: "legacy",
    label: "Legacy plans",
    disabled: true,
    children: [{ value: "starter", label: "Starter" }],
  },
  { value: "custom", label: "Custom" },
];

// A disabled row cannot be selected, checked, opened or run. It still takes focus, so a screen
// reader finds it; `focusableWhenDisabled={false}` makes the arrow keys skip it instead.
export default function TreeDisabledExample() {
  const [focusable, setFocusable] = React.useState(true);
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <Label>
        <Switch checked={focusable} onCheckedChange={setFocusable} />
        Focusable when disabled
      </Label>
      <Tree
        aria-label="Plans"
        items={plans}
        defaultExpanded={["plans"]}
        focusableWhenDisabled={focusable}
      />
    </div>
  );
}
