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
        <FieldLabel>Theme</FieldLabel>
        <Segmented name="theme" required defaultValue="system">
          <SegmentedItem value="light">Light</SegmentedItem>
          <SegmentedItem value="dark">Dark</SegmentedItem>
          <SegmentedItem value="system">System</SegmentedItem>
        </Segmented>
        <FieldDescription>System follows your device's setting.</FieldDescription>
      </Field>
      <Field name="density">
        <FieldLabel>Density</FieldLabel>
        <Segmented name="density" defaultValue="comfortable">
          <SegmentedItem value="compact">Compact</SegmentedItem>
          <SegmentedItem value="comfortable">Comfortable</SegmentedItem>
        </Segmented>
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Save</Button>
        <Button type="reset" variant="secondary">
          Reset
        </Button>
      </div>
      {sent ? <p className="text-sm text-muted-foreground">Saved: {sent}</p> : null}
    </form>
  );
}
