// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { PatternPreset, type PatternPresetProps } from "@/components/okui/chart-patterns";

const variants: { name: string; code: string; options: Omit<PatternPresetProps, "id"> }[] = [
  { name: "default", code: "الافتراضي", options: {} },
  { name: "scale", code: "scale={2}", options: { scale: 2 } },
  { name: "stroke", code: "strokeWidth={2}", options: { strokeWidth: 2 } },
  { name: "opacity", code: "opacity={0.4}", options: { opacity: 0.4 } },
  {
    name: "background",
    code: "tileBackground",
    options: { tileBackground: "color-mix(in oklab, var(--chart-1) 12%, transparent)" },
  },
];

// The same preset, `diagonal-up`, with one option changed at a time.
export default function PatternsOptionsExample() {
  const uid = React.useId().replaceAll(":", "");
  return (
    <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-5">
      {variants.map((variant) => (
        <li key={variant.name} className="flex min-w-0 flex-col gap-1">
          <svg aria-hidden="true" className="h-20 w-full rounded-md border border-border">
            <PatternPreset
              id={`${uid}-${variant.name}`}
              preset="diagonal-up"
              color="var(--chart-1)"
              {...variant.options}
            />
            <rect width="100%" height="100%" fill={`url(#${uid}-${variant.name})`} />
          </svg>
          <code dir="ltr" className="truncate text-start text-xs">
            {variant.code}
          </code>
        </li>
      ))}
    </ul>
  );
}
