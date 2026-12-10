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
        aria-label="Range"
        value={value}
        onValueChange={setValue}
        deselectable={false}
      >
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-muted-foreground">Showing: {value[0]}</p>
    </div>
  );
}
