"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { createSegmentedController, Segmented, SegmentedItem } from "@/components/okui/segmented";
import { useOutcome } from "@/docs/outcome"; // @outcome

// You own the value, and a controller checks an item from anywhere. details.reason says why it
// changed, and details.cancel() keeps the current value. Create one controller per mounted control.
export default function SegmentedControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [controller] = useState(() => createSegmentedController());
  const [value, setValue] = useState<string | null>("week");

  return (
    <div className="flex flex-col items-start gap-3">
      <Field>
        <FieldLabel>المدى</FieldLabel>
        <Segmented
          value={value}
          onValueChange={(next, details) => {
            setValue(next);
            outcome(next, details.reason); // @outcome
          }}
          controller={controller}
        >
          <SegmentedItem value="day">يوم</SegmentedItem>
          <SegmentedItem value="week">أسبوع</SegmentedItem>
          <SegmentedItem value="month">شهر</SegmentedItem>
        </Segmented>
      </Field>
      <Button variant="ghost" size="sm" onClick={() => controller.setValue("month")}>
        اعرض الشهر
      </Button>
    </div>
  );
}
