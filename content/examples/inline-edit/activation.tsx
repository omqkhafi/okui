"use client";

import { useState } from "react";

import { InlineEdit } from "@/components/okui/inline-edit";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

type Mode = "click" | "dblclick" | "focus" | "button";

export default function InlineEditActivationExample() {
  const [mode, setMode] = useState<Mode>("click");
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented
        aria-label="What starts editing"
        value={mode}
        onValueChange={(next) => setMode(next as Mode)}
      >
        <SegmentedItem value="click">Click</SegmentedItem>
        <SegmentedItem value="dblclick">Double click</SegmentedItem>
        <SegmentedItem value="focus">Focus</SegmentedItem>
        <SegmentedItem value="button">Button</SegmentedItem>
      </Segmented>
      <InlineEdit
        key={mode}
        activationMode={mode}
        label="Project name"
        defaultValue="Atlas web app"
      />
    </div>
  );
}
