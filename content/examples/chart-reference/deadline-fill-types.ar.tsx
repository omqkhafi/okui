// SPDX-License-Identifier: Apache-2.0
import { Grid, XAxis } from "@/components/okui/chart";
import { Deadline } from "@/components/okui/chart-reference";
import { Line, LineChart } from "@/components/okui/line-chart";

const days = Array.from({ length: 22 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 9, 1 + index)),
  scope: Math.round(100 * (1 - Math.exp(-(index + 1) / 5)) + 40),
  completed: Math.round(100 * (1 - Math.exp(-(index + 1) / 7))),
}));

const fills = ["pattern", "gradient", "solid"] as const;

// The same date with each of the three fills.
export default function DeadlineFillTypesExample() {
  return (
    <div className="flex w-full flex-col gap-6">
      {fills.map((fillType) => (
        <figure key={fillType} className="flex flex-col gap-2">
          <figcaption className="text-sm text-muted-foreground">
            <code dir="ltr">fillType="{fillType}"</code>
          </figcaption>
          <LineChart data={days} aspectRatio={3.2} aria-label={`موعد التسليم، التعبئة ${fillType}`}>
            <Grid />
            <Deadline date={new Date(Date.UTC(2026, 9, 15))} fillType={fillType} />
            <Line dataKey="completed" label="المنجز" />
            <XAxis />
          </LineChart>
        </figure>
      ))}
    </div>
  );
}
