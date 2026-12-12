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
  const [labels, setLabels] = useState(["Bug", "Feature", "Docs"]);
  const [value, setValue] = useState<string[]>(["Bug"]);
  return (
    <Field>
      <FieldLabel>Labels</FieldLabel>
      <Select
        combobox
        multiple
        fullWidth
        value={value}
        onValueChange={setValue}
        placeholder="Add labels"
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
