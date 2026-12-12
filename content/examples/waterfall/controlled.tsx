"use client";

import * as React from "react";

import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";
import { useOutcome } from "@/docs/outcome"; // @outcome

const trace: WaterfallNode[] = [
  {
    value: "job",
    label: "import-orders",
    start: 0,
    duration: 640,
    children: [
      { value: "fetch", label: "fetch", start: 10, duration: 180 },
      {
        value: "transform",
        label: "transform",
        start: 200,
        duration: 300,
        children: [
          { value: "parse", label: "parse", start: 210, duration: 120 },
          { value: "write", label: "write", start: 340, duration: 150 },
        ],
      },
      { value: "notify", label: "notify", start: 520, duration: 100 },
    ],
  },
];

// The selection and the open spans are two values. Pass `value` or `expanded` with its change
// callback to control it, or `defaultValue` and `defaultExpanded` to start from one. Calling
// `details.cancel()` in a callback refuses the change: here the root span stays open.
export default function WaterfallControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [expanded, setExpanded] = React.useState<string[]>(["job", "transform"]);
  const [value, setValue] = React.useState<string | null>("parse");
  return (
    <Waterfall
      aria-label="Import job"
      items={trace}
      expanded={expanded}
      onExpandedChange={(next, details) => {
        if (!next.includes("job")) {
          details.cancel();
          return;
        }
        setExpanded(next);
        outcome(next, "expanded"); // @outcome
      }}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        outcome(next, "value"); // @outcome
      }}
    />
  );
}
