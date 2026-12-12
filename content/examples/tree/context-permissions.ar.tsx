"use client";

import * as React from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Tree, type TreeNode } from "@/components/okui/tree";

const permissions: TreeNode[] = [
  {
    value: "projects",
    label: "المشاريع",
    children: [
      { value: "projects.view", label: "عرض المشاريع" },
      { value: "projects.edit", label: "تعديل المشاريع" },
      { value: "projects.delete", label: "حذف المشاريع" },
    ],
  },
  {
    value: "billing",
    label: "الفوترة",
    children: [
      { value: "billing.view", label: "عرض الفواتير" },
      { value: "billing.manage", label: "تغيير الباقة" },
    ],
  },
  {
    value: "team",
    label: "الفريق",
    children: [
      { value: "team.invite", label: "دعوة الأعضاء" },
      { value: "team.remove", label: "إزالة الأعضاء" },
    ],
  },
];

const total = permissions.reduce((count, group) => count + (group.children?.length ?? 0), 0);

// A role's permissions as a checklist: checking a group grants all of it, and a group with only some
// of it granted is mixed. The default `leaf` strategy reports the permissions themselves.
export default function TreePermissionsExample() {
  const [granted, setGranted] = React.useState<string[]>(["projects.view", "billing.view"]);
  return (
    <Card className="w-96 max-w-full">
      <CardHeader>
        <CardTitle>دور المحرر</CardTitle>
        <CardDescription>
          {granted.length} من {total} صلاحيات ممنوحة
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tree
          aria-label="الصلاحيات"
          items={permissions}
          checkable
          mode="none"
          guides
          checked={granted}
          onCheckedChange={setGranted}
          defaultExpanded={["projects", "billing", "team"]}
        />
      </CardContent>
    </Card>
  );
}
