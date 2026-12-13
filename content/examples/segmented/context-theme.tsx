"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { MonitorIcon } from "@/lib/okui/icons/monitor";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { SunIcon } from "@/lib/okui/icons/sun";

// A setting with icons and text, in a field with a description.
export default function SegmentedContextThemeExample() {
  return (
    <Field className="w-80 max-w-full">
      <FieldLabel>Appearance</FieldLabel>
      <Segmented fullWidth defaultValue="system">
        <SegmentedItem value="light" icon={SunIcon}>
          Light
        </SegmentedItem>
        <SegmentedItem value="dark" icon={MoonIcon}>
          Dark
        </SegmentedItem>
        <SegmentedItem value="system" icon={MonitorIcon}>
          System
        </SegmentedItem>
      </Segmented>
      <FieldDescription>Choose how the app looks on this device.</FieldDescription>
    </Field>
  );
}
