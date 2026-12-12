"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Slider } from "@/components/okui/slider";

// You own the value: a button resets it, and the look follows.
export default function SliderControlledSteppedExample() {
  const [value, setValue] = useState(50);
  return (
    <div className="flex w-80 max-w-full flex-col gap-3">
      <Slider
        variant="stepped"
        label="Volume"
        aria-label="Volume"
        value={value}
        onValueChange={setValue}
        showValue
      />
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{value}</span>
        <Button variant="ghost" size="sm" onClick={() => setValue(50)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
