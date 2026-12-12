"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { Tree, type TreeNode } from "@/components/okui/tree";

const plans: TreeNode[] = [
  {
    value: "plans",
    label: "الباقات",
    children: [
      { value: "free", label: "المجانية" },
      { value: "pro", label: "الاحترافية" },
      { value: "enterprise", label: "المؤسسات", disabled: true },
    ],
  },
  {
    value: "legacy",
    label: "الباقات القديمة",
    disabled: true,
    children: [{ value: "starter", label: "الأساسية" }],
  },
  { value: "custom", label: "مخصّصة" },
];

// A disabled row cannot be selected, checked, opened or run. It still takes focus, so a screen
// reader finds it; `focusableWhenDisabled={false}` makes the arrow keys skip it instead.
export default function TreeDisabledExample() {
  const [focusable, setFocusable] = React.useState(true);
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <Label>
        <Switch checked={focusable} onCheckedChange={setFocusable} />
        قابلة للتركيز وهي معطّلة
      </Label>
      <Tree
        aria-label="الباقات"
        items={plans}
        defaultExpanded={["plans"]}
        focusableWhenDisabled={focusable}
      />
    </div>
  );
}
