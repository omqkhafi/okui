"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// It breathes while it needs a person, and the answer washes across it in its own color.
export default function BeamWaitingExample() {
  const [answer, setAnswer] = useState<"yes" | "no">();

  return (
    <Card className="w-full max-w-sm">
      <Beam
        motion="pulse"
        finish="wave"
        active={!answer}
        tone={answer === "yes" ? "success" : answer === "no" ? "destructive" : "warning"}
      />
      <CardHeader>
        <CardTitle>Deploy 2.4 to production?</CardTitle>
        <CardDescription>The build passed 212 checks.</CardDescription>
      </CardHeader>
      <CardContent>
        <p role="status" className="text-sm text-muted-foreground">
          {answer === "yes"
            ? "Approved. Deploying now."
            : answer === "no"
              ? "Declined."
              : "Waiting for you."}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {answer ? (
          <Button variant="ghost" onClick={() => setAnswer(undefined)}>
            Ask again
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={() => setAnswer("no")}>
              Decline
            </Button>
            <Button onClick={() => setAnswer("yes")}>Approve</Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
