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

// Pass `value`, `effort` and their change callbacks to keep the choice in your own state.
export default function ModelPickerControlledExample() {
  const [model, setModel] = useState("borealis-mini");
  const [effort, setEffort] = useState("low");
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Controlled</CardTitle>
        <CardDescription>
          `value` and `effort` let a store of yours hold the choice.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <code dir="ltr" className="text-sm">
          {model} · {effort}
        </code>
        <ModelPicker
          models={MODELS}
          value={model}
          onValueChange={setModel}
          efforts={["minimal", "low", "medium", "high"]}
          effort={effort}
          onEffortChange={setEffort}
          align="end"
        />
      </CardContent>
    </Card>
  );
}
