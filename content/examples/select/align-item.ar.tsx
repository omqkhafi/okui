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
        محاذاة العنصر مع الحقل
      </Label>
      <Field>
        <FieldLabel>الأولوية</FieldLabel>
        <Select
          onValueChange={outcome} // @outcome
          defaultValue="medium"
        >
          <SelectTrigger />
          <SelectContent alignItemWithTrigger={aligned}>
            <SelectItem value="urgent">عاجلة</SelectItem>
            <SelectItem value="high">عالية</SelectItem>
            <SelectItem value="medium">متوسطة</SelectItem>
            <SelectItem value="low">منخفضة</SelectItem>
            <SelectItem value="none">بلا أولوية</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
