"use client";

import { Moon02Icon, Sun01Icon, ComputerIcon } from "@hugeicons/core-free-icons";

import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// A setting with icons and text, in a field with a description.
export default function SegmentedControlContextThemeExample() {
  return (
    <Field className="w-80 max-w-full">
      <FieldLabel>Appearance</FieldLabel>
      <SegmentedControl fullWidth defaultValue="system">
        <SegmentedControlItem value="light" icon={Sun01Icon}>
          Light
        </SegmentedControlItem>
        <SegmentedControlItem value="dark" icon={Moon02Icon}>
          Dark
        </SegmentedControlItem>
        <SegmentedControlItem value="system" icon={ComputerIcon}>
          System
        </SegmentedControlItem>
      </SegmentedControl>
      <FieldDescription>Choose how the app looks on this device.</FieldDescription>
    </Field>
  );
}
