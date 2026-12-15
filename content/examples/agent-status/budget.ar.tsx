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
        <CardTitle>ميزانية</CardTitle>
        <CardDescription>
          من ٨٠٪ من الميزانية تتحول التكلفة إلى تحذير، وفوقها إلى خطأ. ويسمعه قارئ الشاشة أيضًا.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <AgentStatus
          phase="working"
          label="يعيد تنظيم وحدة الفوترة"
          elapsed={212}
          cost={cost}
          budget={0.05}
          tokens={Math.round(cost * 400000)}
        />
        <Slider
          aria-label="التكلفة حتى الآن"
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
