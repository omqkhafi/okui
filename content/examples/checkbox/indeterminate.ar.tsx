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
        بعض الملفات محددة
      </Label>
      <p className="text-sm text-muted-foreground">
        الحالة: {checked === "indeterminate" ? "مختلطة" : checked ? "محددة" : "غير محددة"}
      </p>
    </div>
  );
}
