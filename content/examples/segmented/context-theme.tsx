"use client";

import { Moon02Icon, Sun01Icon, ComputerIcon } from "@hugeicons/core-free-icons";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// A setting with icons and text, in a field with a description.
export default function SegmentedContextThemeExample() {
  return (
    <Field className="w-80 max-w-full">
      <FieldLabel>Appearance</FieldLabel>
      <Segmented fullWidth defaultValue="system">
        <SegmentedItem value="light" icon={Sun01Icon}>
          Light
        </SegmentedItem>
        <SegmentedItem value="dark" icon={Moon02Icon}>
          Dark
        </SegmentedItem>
        <SegmentedItem value="system" icon={ComputerIcon}>
          System
        </SegmentedItem>
      </Segmented>
      <FieldDescription>Choose how the app looks on this device.</FieldDescription>
    </Field>
  );
}
