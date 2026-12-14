"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { createTreeController, Tree, type TreeNode } from "@/components/okui/tree";

const sections: TreeNode[] = [
  {
    value: "account",
    label: "الحساب",
    children: [
      { value: "profile", label: "الملف الشخصي" },
      {
        value: "security",
        label: "الأمان",
        children: [
          { value: "password", label: "كلمة المرور" },
          { value: "two-factor", label: "التحقق بخطوتين" },
        ],
      },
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

// A controller drives the tree from anywhere: open or close every branch, select a row, or reveal
// one, which opens its ancestors, scrolls it into view and focuses it. The tree needs `items` so it
// knows the rows inside closed branches.
export default function TreeControllerExample() {
  const [settings] = React.useState(() => createTreeController());
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => settings.expandAll()}>
          فتح الكل
        </Button>
        <Button size="sm" variant="secondary" onClick={() => settings.collapseAll()}>
          إغلاق الكل
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            settings.setValue("two-factor");
            settings.reveal("two-factor");
          }}
        >
          إيجاد التحقق بخطوتين
        </Button>
      </div>
      <Tree aria-label="الإعدادات" items={sections} controller={settings} />
    </div>
  );
}
