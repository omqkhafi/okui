"use client";

import { useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { SegmentedControl } from "@/components/okui/segmented-control";

const PRICES = { monthly: 12, yearly: 99 } as const;

// The control picks what the card shows: here the price for a billing period.
export default function SegmentedControlContextPricingExample() {
  const [period, setPeriod] = useState<keyof typeof PRICES>("monthly");

  return (
    <Card className="w-72 max-w-full">
      <CardHeader>
        <CardTitle>الباقة الاحترافية</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <SegmentedControl
          aria-label="دورة الفوترة"
          fullWidth
          value={period}
          onValueChange={(next) => next && setPeriod(next as keyof typeof PRICES)}
          options={[
            { value: "monthly", label: "شهريًا" },
            { value: "yearly", label: "سنويًا" },
          ]}
        />
        <p className="text-3xl font-semibold tabular-nums">
          ${PRICES[period]}
          <span className="ms-1 text-sm font-normal text-muted-foreground">
            {period === "monthly" ? "في الشهر" : "في السنة"}
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
