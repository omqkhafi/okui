"use client";

import { useState } from "react";

import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";

export default function CheckboxIndeterminateExample() {
  const [checked, setChecked] = useState<boolean | "indeterminate">("indeterminate");
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox checked={checked} onCheckedChange={setChecked} />
        Some files selected
      </Label>
      <p className="text-sm text-muted-foreground">
        State: {checked === "indeterminate" ? "mixed" : checked ? "checked" : "unchecked"}
      </p>
    </div>
  );
}
