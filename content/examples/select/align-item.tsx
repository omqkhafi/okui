"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectAlignItemExample() {
  const outcome = useOutcome(); // @outcome
  const [aligned, setAligned] = useState(true);
  return (
    <div className="flex flex-col gap-4">
      <Label>
        <Switch checked={aligned} onCheckedChange={setAligned} />
        Align item with trigger
      </Label>
      <Field>
        <FieldLabel>Priority</FieldLabel>
        <Select
          onValueChange={outcome} // @outcome
          defaultValue="medium"
        >
          <SelectTrigger />
          <SelectContent alignItemWithTrigger={aligned}>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="none">No priority</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
