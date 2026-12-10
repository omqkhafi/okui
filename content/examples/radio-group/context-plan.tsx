"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";

const plans = [
  { value: "free", title: "Free", text: "For trying it out.", monthly: 0, yearly: 0 },
  { value: "pro", title: "Pro", text: "For one person.", monthly: 12, yearly: 10 },
  {
    value: "team",
    title: "Team",
    text: "For a group, with shared projects.",
    monthly: 29,
    yearly: 24,
  },
];

// Two groups: the billing cycle in a row, and the plan as cards. The prices follow the cycle.
export default function RadioGroupContextPlanExample() {
  const [cycle, setCycle] = useState("monthly");
  const [plan, setPlan] = useState("pro");
  const chosen = plans.find((item) => item.value === plan) ?? plans[0]!;

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle as="h3">Choose your plan</CardTitle>
        <CardDescription>Change or cancel at any time.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <RadioGroup
          aria-label="Billing cycle"
          value={cycle}
          onValueChange={(next) => setCycle(String(next))}
          className="flex flex-wrap items-center gap-6"
        >
          <Label>
            <RadioGroupItem value="monthly" />
            Monthly
          </Label>
          <Label>
            <RadioGroupItem value="yearly" />
            Yearly
            <Badge variant="success">Save 20%</Badge>
          </Label>
        </RadioGroup>
        <RadioGroup
          aria-label="Plan"
          value={plan}
          onValueChange={(next) => setPlan(String(next))}
          className="sm:grid-cols-3"
        >
          {plans.map((item) => (
            <Field
              key={item.value}
              orientation="horizontal"
              className="relative rounded-xl border border-border p-4 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-1 has-data-checked:ring-primary"
            >
              <RadioGroupItem value={item.value} />
              <FieldContent>
                <FieldLabel className="after:absolute after:inset-0">{item.title}</FieldLabel>
                <FieldDescription>{item.text}</FieldDescription>
                <span className="mt-1 text-sm font-medium tabular-nums">
                  ${cycle === "monthly" ? item.monthly : item.yearly} / month
                </span>
              </FieldContent>
            </Field>
          ))}
        </RadioGroup>
        <Button className="w-fit">
          {chosen.monthly === 0 ? "Start for free" : `Upgrade to ${chosen.title}`}
        </Button>
      </CardContent>
    </Card>
  );
}
