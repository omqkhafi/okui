"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditControlledExample() {
  const [value, setValue] = useState("Atlas web app");
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex items-center gap-3">
      <InlineEdit
        label="Project name"
        value={value}
        onValueChange={setValue}
        editing={editing}
        onEditingChange={setEditing}
        editIcon={false}
      />
      <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
        Rename
      </Button>
    </div>
  );
}
