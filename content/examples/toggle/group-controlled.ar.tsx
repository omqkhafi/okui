"use client";

import { useState } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// The value is always an array of strings, also when one at a time.
export default function ToggleGroupControlledExample() {
  const [value, setValue] = useState<string[]>(["week"]);

  return (
    <div className="flex flex-col items-start gap-3">
      <ToggleGroup
        variant="outline"
        aria-label="المدى"
        value={value}
        onValueChange={setValue}
        deselectable={false}
      >
        <ToggleGroupItem value="day">يوم</ToggleGroupItem>
        <ToggleGroupItem value="week">أسبوع</ToggleGroupItem>
        <ToggleGroupItem value="month">شهر</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-muted-foreground">المعروض: {value[0]}</p>
    </div>
  );
}
