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
        <CardTitle>Pro plan</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <SegmentedControl
          aria-label="Billing period"
          fullWidth
          value={period}
          onValueChange={(next) => next && setPeriod(next as keyof typeof PRICES)}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
        />
        <p className="text-3xl font-semibold tabular-nums">
          ${PRICES[period]}
          <span className="ms-1 text-sm font-normal text-muted-foreground">
            {period === "monthly" ? "per month" : "per year"}
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
