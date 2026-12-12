// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { PatternPreset } from "@/components/okui/chart-patterns";
import { PATTERN_PRESETS } from "@/lib/okui/chart-fills";

const families = [
  { id: "lines", title: "الخطوط" },
  { id: "grids", title: "الشبكات" },
  { id: "dashed", title: "الخطوط المتقطعة والمنقطة" },
  { id: "dots", title: "النقاط" },
  { id: "circles", title: "الدوائر" },
  { id: "tiles", title: "المربعات" },
] as const;

// Every preset, painted in one color. `PATTERN_PRESETS` lists them with their family and tile size.
export default function PatternsPresetsExample() {
  const uid = React.useId().replaceAll(":", "");
  return (
    <div className="flex w-full flex-col gap-6">
      {families.map((family) => (
        <section key={family.id} className="flex flex-col gap-2">
          <p className="text-sm font-semibold">{family.title}</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PATTERN_PRESETS.filter((preset) => preset.family === family.id).map((preset) => (
              <li key={preset.id} className="flex min-w-0 flex-col gap-1">
                <svg aria-hidden="true" className="h-14 w-full rounded-md border border-border">
                  <PatternPreset id={`${uid}-${preset.id}`} preset={preset.id} />
                  <rect width="100%" height="100%" fill={`url(#${uid}-${preset.id})`} />
                </svg>
                <code dir="ltr" className="truncate text-start text-xs">
                  {preset.id}
                </code>
                <span className="text-xs text-muted-foreground">بلاطة {preset.size}px</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
