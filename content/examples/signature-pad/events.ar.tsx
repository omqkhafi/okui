"use client";

import { useState } from "react";

import { SignaturePad } from "@/components/okui/signature-pad";

// `onStrokeStart` and `onStrokeEnd` run for each line, the second with the stroke: its points, its
// color and its nib. `onValueChange` runs for every change, undo and clear included.
export default function SignaturePadEventsExample() {
  const [log, setLog] = useState<string[]>([]);
  const add = (line: string) => setLog((lines) => [line, ...lines].slice(0, 4));
  return (
    <div className="flex w-full flex-col gap-3">
      <SignaturePad
        onStrokeStart={() => add("بدأ الخط")}
        onStrokeEnd={(stroke) => add(`انتهى الخط، النقاط: ${stroke.points.length}`)}
        onValueChange={(_, details) => details.reason !== "stroke" && add(details.reason)}
      />
      <ul className="min-h-20 text-sm text-muted-foreground" aria-label="الأحداث">
        {log.map((line, index) => (
          <li key={`${index}-${line}`}>{line}</li>
        ))}
      </ul>
    </div>
  );
}
