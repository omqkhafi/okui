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
import { Confirmation, type ConfirmationScope } from "@/components/okui/confirmation";

type Turn = {
  id: number;
  state: "requested" | "approved" | "denied";
  scope?: ConfirmationScope;
  skipped?: boolean;
};

// `onApprove` is told `once` or `always`. The component keeps nothing: you store that this tool is allowed and skip the question next time.
export default function ConfirmationAlwaysExample() {
  const [turns, setTurns] = useState<Turn[]>([{ id: 0, state: "requested" }]);
  const [allowed, setAllowed] = useState(false);

  const answer = (id: number, change: Partial<Turn>) =>
    setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change } : turn)));

  function ask() {
    const id = turns.length;
    // A tool that was allowed for good is not asked about again.
    setTurns((all) => [
      ...all,
      allowed
        ? { id, state: "approved", scope: "always", skipped: true }
        : { id, state: "requested" },
    ]);
  }

  const waiting = turns.some((turn) => turn.state === "requested");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Always allow</CardTitle>
        <CardDescription>
          Offer “Always allow” with `always`. Remembering it is yours: here the second request is
          not asked.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {turns.map((turn) => (
          <Confirmation
            variant="bare"
            key={turn.id}
            name="read_file"
            state={turn.state}
            scope={turn.scope}
            description={
              turn.skipped ? "Allowed before, so it was not asked." : "Reads the file notes.md."
            }
            always
            onApprove={(scope) => {
              answer(turn.id, { state: "approved", scope });
              if (scope === "always") setAllowed(true);
            }}
            onDeny={() => answer(turn.id, { state: "denied" })}
          />
        ))}
      </CardContent>
      <CardFooter>
        <Button variant="ghost" size="sm" onClick={ask} disabled={waiting}>
          Ask for a tool
        </Button>
      </CardFooter>
    </Card>
  );
}
