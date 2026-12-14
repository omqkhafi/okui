"use client";

import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";

// Press an answer under each size. The caption is what made the group look that way.
function Invite({
  code,
  size,
  fullWidth,
}: {
  code: string;
  size?: "sm" | "lg";
  fullWidth?: boolean;
}) {
  const [answer, setAnswer] = useState<"yes" | "no">();

  return (
    <figure className="flex flex-col gap-2">
      <div className="flex flex-col items-center gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 text-sm shadow-md">
        <p
          role="status"
          className={`font-medium ${answer === "yes" ? "text-success" : answer === "no" ? "text-destructive" : "text-muted-foreground"}`}
        >
          {answer === "yes" ? "Accepted" : answer === "no" ? "Declined" : "Lunch on Sunday?"}
        </p>
        <ButtonGroup aria-label={`Answer: ${code}`} fullWidth={fullWidth}>
          <Button size={size} variant="secondary" onClick={() => setAnswer("no")}>
            Decline
          </Button>
          <Button size={size} onClick={() => setAnswer("yes")}>
            Accept
          </Button>
        </ButtonGroup>
      </div>
      <figcaption className="text-center">
        <code dir="ltr" className="text-xs text-muted-foreground">
          {code}
        </code>
      </figcaption>
    </figure>
  );
}

export default function ButtonGroupSizesExample() {
  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-4 sm:grid-cols-2">
      <Invite code='size="sm"' size="sm" />
      <Invite code="default" />
      <Invite code='size="lg"' size="lg" />
      <Invite code="fullWidth" fullWidth />
    </div>
  );
}
