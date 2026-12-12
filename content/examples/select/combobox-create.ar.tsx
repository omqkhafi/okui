"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectCreate,
  SelectItem,
  SelectTrigger,
} from "@/components/okui/select";

export default function SelectComboboxCreateExample() {
  const [labels, setLabels] = useState(["خطأ", "ميزة", "توثيق"]);
  const [value, setValue] = useState<string[]>(["خطأ"]);
  return (
    <Field>
      <FieldLabel>الوسوم</FieldLabel>
      <Select
        combobox
        multiple
        fullWidth
        value={value}
        onValueChange={setValue}
        placeholder="أضف وسومًا"
      >
        <SelectTrigger />
        <SelectContent>
          {labels.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
          <SelectCreate
            onCreate={(text) =>
              new Promise<void>((resolve) =>
                setTimeout(() => {
                  setLabels((current) => [...current, text]);
                  setValue((current) => [...current, text]);
                  resolve();
                }, 400),
              )
            }
          />
        </SelectContent>
      </Select>
    </Field>
  );
}
