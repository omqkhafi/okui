"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent } from "@/components/okui/select";
import { SelectTrigger } from "@/components/okui/select";

const titles = ["مصمم", "مهندس", "مدير منتج", "باحث"];

// The text becomes the value when it matches nothing, on Enter with nothing highlighted or when the
// field loses focus. It does not add an item to the list.
export default function SelectComboboxCustomExample() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Field>
      <FieldLabel>المسمى الوظيفي</FieldLabel>
      <Select
        combobox
        allowCustomValue
        items={titles}
        placeholder="اكتب أو اختر مسمى"
        onValueChange={setValue}
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
      <FieldDescription>اكتب مسمى غير مقترح واضغط Enter.</FieldDescription>
      <output dir="auto" className="text-sm text-muted-foreground">
        {value ?? "…"}
      </output>
    </Field>
  );
}
