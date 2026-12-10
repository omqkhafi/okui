"use client";

import * as React from "react";

import { Tree, type TreeNode } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const sections: TreeNode[] = [
  {
    value: "account",
    label: "الحساب",
    children: [
      { value: "profile", label: "الملف الشخصي" },
      { value: "security", label: "الأمان" },
    ],
  },
  {
    value: "workspace",
    label: "مساحة العمل",
    children: [
      { value: "members", label: "الأعضاء" },
      { value: "billing", label: "الفوترة" },
    ],
  },
];

// Selection, open branches and checkboxes are three separate values. Pass a value with its change
// callback to control it. Calling `details.cancel()` in a callback refuses the change.
export default function TreeControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [expanded, setExpanded] = React.useState<string[]>(["account"]);
  const [value, setValue] = React.useState<string | null>("profile");
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="الإعدادات"
        items={sections}
        expanded={expanded}
        onExpandedChange={(next) => {
          setExpanded(next);
          outcome(next, "expanded"); // @outcome
        }}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          outcome(next, "value"); // @outcome
        }}
      />
    </div>
  );
}
