"use client";

import { useRef } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// `onConfirm` returns a promise: the control shows that it works, ignores a second press, and shows
// the result. A rejection shows the error with Retry, which runs the same handler again.
export default function ConfirmButtonAsyncExample() {
  const attempts = useRef(0);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>API keys</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span>Production</span>
          <ConfirmButton
            size="sm"
            variant="ghost"
            tone="destructive"
            label="Revoke"
            prompt="Revoke it?"
            confirmLabel="Revoke"
            pendingLabel="Revoking…"
            doneLabel="Revoked"
            onConfirm={() => wait(1200)}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span>Staging (fails once)</span>
          <ConfirmButton
            size="sm"
            variant="ghost"
            tone="destructive"
            label="Revoke"
            prompt="Revoke it?"
            confirmLabel="Revoke"
            pendingLabel="Revoking…"
            doneLabel="Revoked"
            errorLabel="Couldn’t revoke"
            onConfirm={async () => {
              await wait(1200);
              attempts.current += 1;
              if (attempts.current % 2 === 1) throw new Error("Network");
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
