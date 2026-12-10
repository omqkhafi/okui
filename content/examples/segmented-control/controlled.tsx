"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import {
  createSegmentedControlController,
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/okui/segmented-control";
import { useOutcome } from "@/docs/outcome"; // @outcome

// You own the value, and a controller checks an item from anywhere. details.reason says why it
// changed, and details.cancel() keeps the current value. Create one controller per mounted control.
export default function SegmentedControlControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [controller] = useState(() => createSegmentedControlController());
  const [value, setValue] = useState<string | null>("week");

  return (
    <div className="flex flex-col items-start gap-3">
      <Field>
        <FieldLabel>Range</FieldLabel>
        <SegmentedControl
          value={value}
          onValueChange={(next, details) => {
            setValue(next);
            outcome(next, details.reason); // @outcome
          }}
          controller={controller}
        >
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <Button variant="ghost" size="sm" onClick={() => controller.setValue("month")}>
        Show month
      </Button>
    </div>
  );
}
