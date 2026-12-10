"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// Each item holds a hidden native radio, so the value submits under the control's name. `required`
// blocks the form until there is a choice, and a reset returns to `defaultValue`.
export default function SegmentedControlFormExample() {
  const [sent, setSent] = useState("");

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(`theme=${data.get("theme")}, density=${data.get("density")}`);
      }}
    >
      <Field name="theme">
        <FieldLabel>السمة</FieldLabel>
        <SegmentedControl name="theme" required defaultValue="system">
          <SegmentedControlItem value="light">فاتحة</SegmentedControlItem>
          <SegmentedControlItem value="dark">داكنة</SegmentedControlItem>
          <SegmentedControlItem value="system">النظام</SegmentedControlItem>
        </SegmentedControl>
        <FieldDescription>النظام يتبع إعداد جهازك.</FieldDescription>
      </Field>
      <Field name="density">
        <FieldLabel>الكثافة</FieldLabel>
        <SegmentedControl name="density" defaultValue="comfortable">
          <SegmentedControlItem value="compact">مضغوطة</SegmentedControlItem>
          <SegmentedControlItem value="comfortable">مريحة</SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <div className="flex gap-2">
        <Button type="submit">حفظ</Button>
        <Button type="reset" variant="outline">
          إعادة ضبط
        </Button>
      </div>
      {sent ? <p className="text-sm text-muted-foreground">تم الحفظ: {sent}</p> : null}
    </form>
  );
}
