"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// You own the value. It keeps its shape: a number stays a number and an array stays an array.
// details.reason says why it changed, and details.cancel() keeps the current value.
export default function SliderControlledExample() {
  const [value, setValue] = useState([30, 70]);
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <Field>
        <FieldLabel>درجة الحرارة</FieldLabel>
        <Slider value={value} onValueChange={setValue} showValue />
      </Field>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{value.join(" – ")}</span>
        <Button variant="ghost" size="sm" onClick={() => setValue([30, 70])}>
          إعادة ضبط
        </Button>
      </div>
    </div>
  );
}
