"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Confirmation } from "@/components/okui/confirmation";
import { Tool } from "@/components/okui/tool";

type Answer = "asking" | "approved" | "denied";

// The question is not a step the agent takes, so it sits in the conversation. When the person answers, set `state` and carry the answer out: here, the Tool runs or is shown as denied.
export default function ConfirmationOverviewExample() {
  const [answer, setAnswer] = useState<Answer>("asking");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Ask before it runs</CardTitle>
        <CardDescription>
          The model wants to delete files. Allow it or deny it: the question becomes a line, and the
          call is a Tool.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Confirmation
          variant="bare"
          name="delete_files"
          state={answer === "asking" ? "requested" : answer}
          title="Delete 14 files from the project?"
          description="Deletes 14 files from the build folder. This cannot be undone."
          destructive
          onApprove={() => setAnswer("approved")}
          onDeny={() => setAnswer("denied")}
        />
        {answer === "approved" ? (
          <Tool
            name="delete_files"
            state="done"
            description="0.2 s"
            input={{ path: "dist/", files: 14 }}
          />
        ) : null}
        {answer === "denied" ? <Tool name="delete_files" state="denied" /> : null}
      </CardContent>
      {answer !== "asking" ? (
        <CardFooter>
          <Button variant="ghost" size="sm" onClick={() => setAnswer("asking")}>
            Ask again
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
