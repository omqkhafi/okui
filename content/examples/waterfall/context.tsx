"use client";

import * as React from "react";

import { Waterfall, waterfallExtent, type WaterfallNode } from "@/components/okui/waterfall";

const run: WaterfallNode[] = [
  {
    value: "ci",
    label: "pipeline #482",
    start: 0,
    duration: 252000,
    children: [
      { value: "install", label: "install", start: 1000, duration: 38000, tone: "muted" },
      { value: "lint", label: "lint", start: 40000, duration: 22000, tone: "success" },
      { value: "test", label: "test", start: 40000, duration: 96000, tone: "danger" },
      { value: "build", label: "build", start: 64000, duration: 71000, tone: "success" },
      { value: "deploy", label: "deploy", start: 138000, duration: 110000, tone: "warning" },
    ],
  },
];

const results: Record<string, string> = {
  ci: "Failed",
  install: "Passed",
  lint: "Passed",
  test: "Failed",
  build: "Passed",
  deploy: "Slow",
};

const seconds = (ms: number) => `${Math.round(ms / 1000)} s`;
const spans = [run[0]!, ...run[0]!.children!];
const [, total] = waterfallExtent(run);

// A pipeline as a trace: each step is a bar, parallel steps overlap, and the color says how it
// ended. The selected row opens its details below, and `format` writes the times in seconds.
export default function WaterfallContextExample() {
  const [value, setValue] = React.useState<string | null>("test");
  const span = spans.find((item) => item.value === value);
  return (
    <div className="flex w-full flex-col gap-3">
      <Waterfall
        aria-label="Pipeline run"
        items={run}
        defaultExpanded={["ci"]}
        value={value}
        onValueChange={setValue}
        format={seconds}
        columns={[
          {
            id: "result",
            header: "Result",
            cell: (step) => results[step.value],
            width: "6rem",
          },
        ]}
      />
      <p
        aria-live="polite"
        className="rounded-(--ok-radius-surface) border border-border bg-card p-3 text-sm"
      >
        {span
          ? `${span.label}: starts at ${seconds(span.start)}, lasts ${seconds(span.duration)} (of ${seconds(total)}).`
          : "Select a step to see its times."}
      </p>
    </div>
  );
}
