"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// Each item holds a hidden native radio, so the value submits under the control's name. `required`
// blocks the form until there is a choice, and a reset returns to `defaultValue`.
export default function SegmentedFormExample() {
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
        <Segmented name="theme" required defaultValue="system">
          <SegmentedItem value="light">فاتحة</SegmentedItem>
          <SegmentedItem value="dark">داكنة</SegmentedItem>
          <SegmentedItem value="system">النظام</SegmentedItem>
        </Segmented>
        <FieldDescription>النظام يتبع إعداد جهازك.</FieldDescription>
      </Field>
      <Field name="density">
        <FieldLabel>الكثافة</FieldLabel>
        <Segmented name="density" defaultValue="comfortable">
          <SegmentedItem value="compact">مضغوطة</SegmentedItem>
          <SegmentedItem value="comfortable">مريحة</SegmentedItem>
        </Segmented>
      </Field>
      <div className="flex gap-2">
        <Button type="submit">حفظ</Button>
        <Button type="reset" variant="secondary">
          إعادة ضبط
        </Button>
      </div>
      {sent ? <p className="text-sm text-muted-foreground">تم الحفظ: {sent}</p> : null}
    </form>
  );
}
