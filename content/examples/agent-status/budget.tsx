"use client";

import * as React from "react";

import { AgentStatus } from "@/components/okui/agent-status";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Slider } from "@/components/okui/slider";

export default function AgentStatusBudgetExample() {
  const [cost, setCost] = React.useState(0.02);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A budget</CardTitle>
        <CardDescription>
          From 80% of the budget the cost turns to a warning, and over it to an error. A screen
          reader hears it too.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <AgentStatus
          phase="working"
          label="Refactoring the billing module"
          elapsed={212}
          cost={cost}
          budget={0.05}
          tokens={Math.round(cost * 400000)}
        />
        <Slider
          aria-label="Cost so far"
          min={0}
          max={0.08}
          step={0.002}
          value={cost}
          onValueChange={(value) => setCost(Array.isArray(value) ? (value[0] ?? 0) : value)}
        />
      </CardContent>
    </Card>
  );
}
