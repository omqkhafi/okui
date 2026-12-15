"use client";

import * as React from "react";

import { Checkpoint } from "@/components/okui/checkpoint";
import { Marker } from "@/components/okui/marker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const OPTIONS = [
  { value: "squash", label: "Squash and merge", risk: "medium" as const },
  { value: "rebase", label: "Rebase and merge", risk: "high" as const },
];

// A receipt keeps what was chosen and its risk. Controlled, the page knows the value too.
export default function CheckpointReceiptExample() {
  const [value, setValue] = React.useState<string | undefined>("squash");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The receipt</CardTitle>
        <CardDescription>
          Once there is a value the question folds into one line with its risk. Undo opens it again.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Checkpoint
          title="How should the branch land?"
          options={OPTIONS}
          value={value}
          onValueChange={setValue}
          onUndo={() => {}}
        />
        <Marker variant="soft">{value ? `Chosen: ${value}` : "Still open"}</Marker>
      </CardContent>
    </Card>
  );
}
