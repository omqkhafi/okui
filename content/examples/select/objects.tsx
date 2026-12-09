"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

type Member = { id: number; name: string; email: string };

const members: Member[] = [
  { id: 1, name: "Hollis Grant", email: "hollis@example.com" },
  { id: 2, name: "Inès Moreau", email: "ines@example.com" },
  { id: 3, name: "Kofi Mensah", email: "kofi@example.com" },
  { id: 4, name: "Wren Takahashi", email: "wren@example.com" },
];

// The value is an object. `itemToValue` is what is sent with a form, `itemToLabel` what the field
// shows, and `isItemEqualToValue` matches a copy of an item with the item.
export default function SelectObjectsExample() {
  const [sent, setSent] = useState("");
  return (
    <div className="flex flex-col gap-2">
      <Field>
        <FieldLabel>Assignee</FieldLabel>
        <Select
          name="assignee"
          defaultValue={{ ...members[1]! }}
          placeholder="Unassigned"
          itemToValue={(member) => String(member.id)}
          itemToLabel={(member) => member.name}
          isItemEqualToValue={(item, value) => item.id === value.id}
          onValueChange={(member) => setSent(member ? String(member.id) : "")}
        >
          <SelectTrigger />
          <SelectContent>
            {members.map((member) => (
              <SelectItem key={member.id} value={member} label={member.name}>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{member.name}</span>
                  <span dir="ltr" className="truncate text-xs text-muted-foreground">
                    {member.email}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <output dir="ltr" className="text-sm text-muted-foreground">
        assignee={sent || "2"}
      </output>
    </div>
  );
}
