"use client";

import { useState } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent } from "@/components/okui/select";
import { SelectTrigger } from "@/components/okui/select";

const titles = ["Designer", "Engineer", "Product manager", "Researcher"];

// The text becomes the value when it matches nothing, on Enter with nothing highlighted or when the
// field loses focus. It does not add an item to the list.
export default function SelectComboboxCustomExample() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Field>
      <FieldLabel>Job title</FieldLabel>
      <Select
        combobox
        allowCustomValue
        items={titles}
        placeholder="Type or choose a title"
        onValueChange={setValue}
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
      <FieldDescription>Type a title that is not suggested and press Enter.</FieldDescription>
      <output dir="auto" className="text-sm text-muted-foreground">
        {value ?? "…"}
      </output>
    </Field>
  );
}
