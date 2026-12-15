"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function AlertDismissibleExample() {
  const outcome = useOutcome(); // @outcome

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert
        tone="info"
        dismissible
        onOpenChange={(open) => outcome({ open })} // @outcome
      >
        <AlertTitle>Tip: press / to search</AlertTitle>
        <AlertDescription>
          Close this alert and the text below moves up to fill the space.
        </AlertDescription>
      </Alert>
      <Alert tone="success" variant="solid" dismissible>
        <AlertTitle>Backup complete</AlertTitle>
        <AlertDescription>
          Close it any time: the button follows the colors of the fill.
        </AlertDescription>
      </Alert>
      <p className="text-sm text-muted-foreground">
        This text is part of the page, below the alert.
      </p>
    </div>
  );
}
