"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Button } from "@/components/okui/button";

// Each alert is added to the page after a press, which is when a screen reader should say it.
export default function AlertLiveExample() {
  const [shown, setShown] = useState(false);

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setShown((value) => !value)}
      >
        {shown ? "Clear" : "Run the check"}
      </Button>
      {shown ? (
        <>
          <Alert tone="success">
            <AlertTitle>Polite, role="status"</AlertTitle>
            <AlertDescription>
              Every tone except destructive waits for the reader to finish.
            </AlertDescription>
          </Alert>
          <Alert tone="destructive">
            <AlertTitle>Assertive, role="alert"</AlertTitle>
            <AlertDescription>
              A destructive alert interrupts, so use it for what cannot wait.
            </AlertDescription>
          </Alert>
          <Alert tone="warning" live="assertive">
            <AlertTitle>A warning made assertive</AlertTitle>
            <AlertDescription>live="assertive" raises any tone.</AlertDescription>
          </Alert>
          <Alert tone="info" live="off">
            <AlertTitle>No live region</AlertTitle>
            <AlertDescription>
              live="off" is for a message already on the page when it loads.
            </AlertDescription>
          </Alert>
        </>
      ) : null}
    </div>
  );
}
