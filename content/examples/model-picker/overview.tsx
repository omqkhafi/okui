"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { ModelPicker, type ModelOption } from "@/components/okui/model-picker";

const MODELS: ModelOption[] = [
  {
    id: "atlas-large",
    name: "Atlas Large",
    provider: "Atlas",
    description: "The most capable, for hard problems",
    badges: ["Vision", "1M"],
  },
  {
    id: "atlas-fast",
    name: "Atlas Fast",
    provider: "Atlas",
    description: "Quick answers",
    badges: ["200K"],
  },
  {
    id: "borealis-2",
    name: "Borealis 2",
    provider: "Borealis",
    description: "Balanced for everyday work",
    badges: ["Vision"],
  },
  {
    id: "borealis-mini",
    name: "Borealis Mini",
    provider: "Borealis",
    description: "Small and cheap",
    badges: ["128K"],
  },
  {
    id: "cirrus-1",
    name: "Cirrus 1",
    provider: "Cirrus",
    description: "Not available on this plan",
    disabled: true,
  },
];

// `onValueChange` receives the id and the model. Choosing closes the panel; the choice is yours to keep.
export default function ModelPickerOverviewExample() {
  const [model, setModel] = useState("atlas-fast");
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Choose the model</CardTitle>
        <CardDescription>
          Search, pick a model from its group, and set how hard it thinks.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">Now talking to</span>
        <ModelPicker
          models={MODELS}
          value={model}
          onValueChange={setModel}
          efforts={["minimal", "low", "medium", "high"]}
          defaultEffort="medium"
          align="end"
        />
      </CardContent>
    </Card>
  );
}
