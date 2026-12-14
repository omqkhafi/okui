"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { createTreeController, Tree, type TreeNode } from "@/components/okui/tree";

const sections: TreeNode[] = [
  {
    value: "account",
    label: "Account",
    children: [
      { value: "profile", label: "Profile" },
      {
        value: "security",
        label: "Security",
        children: [
          { value: "password", label: "Password" },
          { value: "two-factor", label: "Two-factor authentication" },
        ],
      },
    ],
  },
  {
    value: "workspace",
    label: "Workspace",
    children: [
      { value: "members", label: "Members" },
      { value: "billing", label: "Billing" },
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
          Expand all
        </Button>
        <Button size="sm" variant="secondary" onClick={() => settings.collapseAll()}>
          Collapse all
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            settings.setValue("two-factor");
            settings.reveal("two-factor");
          }}
        >
          Find two-factor
        </Button>
      </div>
      <Tree aria-label="Settings" items={sections} controller={settings} />
    </div>
  );
}
