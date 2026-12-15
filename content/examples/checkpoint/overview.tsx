"use client";

import { Checkpoint } from "@/components/okui/checkpoint";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

export default function CheckpointOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A decision</CardTitle>
        <CardDescription>
          Press a button or its number. The question folds into a receipt, and Undo stays for ten
          seconds.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Checkpoint
          title="Merge the migration into main?"
          description="12 files change and the users table gets a new column."
          undoSeconds={10}
          onUndo={() => {}}
          options={[
            {
              value: "merge",
              label: "Merge now",
              description: "Runs the migration on the shared database.",
              risk: "high",
            },
            {
              value: "pr",
              label: "Open a pull request",
              description: "Waits for a review before anything runs.",
              risk: "low",
              recommended: true,
            },
            {
              value: "later",
              label: "Not yet",
              description: "Keeps the branch and stops here.",
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}
