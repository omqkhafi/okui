"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { UndoToaster, undoToast } from "@/components/okui/undo-toast";

type Member = { id: string; name: string; role: string };

const MEMBERS: Member[] = [
  { id: "1", name: "Emma Collins", role: "Designer" },
  { id: "2", name: "Daniel Kim", role: "Engineer" },
  { id: "3", name: "Sofia Ramirez", role: "Product" },
  { id: "4", name: "Marcus Johnson", role: "Support" },
];

// The shared `undoToast` takes removals from anywhere, and each entry brings its own onCommit, so
// the table needs no controller of its own. The hidden rows are read from the same object.
export default function UndoToastTableExample() {
  const [members, setMembers] = React.useState(MEMBERS);
  React.useSyncExternalStore(undoToast.subscribe, undoToast.getRevision, undoToast.getRevision);
  const visible = members.filter((member) => !undoToast.isPending(member.id));

  function remove(member: Member) {
    undoToast.push({
      key: member.id,
      item: member,
      kind: "remove",
      onCommit: () => setMembers((current) => current.filter((item) => item.id !== member.id)),
    });
  }

  return (
    <div className="w-full max-w-lg">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-start text-muted-foreground">
            <th className="py-2 text-start font-medium">Name</th>
            <th className="py-2 text-start font-medium">Role</th>
            <th className="py-2">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((member) => (
            <tr key={member.id} className="border-b border-border">
              <td className="py-2">{member.name}</td>
              <td className="py-2 text-muted-foreground">{member.role}</td>
              <td className="py-2 text-end">
                <Button variant="ghost" size="sm" onClick={() => remove(member)}>
                  Remove
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {visible.length === 0 ? (
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => setMembers(MEMBERS)}>
          Reset
        </Button>
      ) : null}
      <UndoToaster />
    </div>
  );
}
