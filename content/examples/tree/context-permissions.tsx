"use client";

import * as React from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Tree, type TreeNode } from "@/components/okui/tree";

const permissions: TreeNode[] = [
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "projects.view", label: "View projects" },
      { value: "projects.edit", label: "Edit projects" },
      { value: "projects.delete", label: "Delete projects" },
    ],
  },
  {
    value: "billing",
    label: "Billing",
    children: [
      { value: "billing.view", label: "View invoices" },
      { value: "billing.manage", label: "Change the plan" },
    ],
  },
  {
    value: "team",
    label: "Team",
    children: [
      { value: "team.invite", label: "Invite members" },
      { value: "team.remove", label: "Remove members" },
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
        <CardTitle>Editor role</CardTitle>
        <CardDescription>
          {granted.length} of {total} permissions granted
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tree
          aria-label="Permissions"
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
