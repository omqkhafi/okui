"use client";

import { useState } from "react";

import { RevealButton } from "@/components/okui/reveal-button";

// `mode` chooses how long the value stays. Each caption says whether it shows right now.
export default function RevealButtonModesExample() {
  const [held, setHeld] = useState(false);
  const [toggled, setToggled] = useState(false);
  const cases = [
    { mode: "hold" as const, shown: held, set: setHeld },
    { mode: "toggle" as const, shown: toggled, set: setToggled },
  ];

  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
      {cases.map(({ mode, shown, set }) => (
        <figure key={mode} className="flex flex-col gap-2">
          <div className="flex min-h-24 items-center justify-center rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
            <RevealButton
              mode={mode}
              label={mode === "hold" ? "Card PIN" : "Invite code"}
              secret={mode === "hold" ? "4921" : "WELCOME-24"}
              masked={mode === "hold" ? "••••" : "••••••••••"}
              onRevealedChange={set}
            />
          </div>
          <figcaption className="text-center text-xs text-muted-foreground">
            <code dir="ltr">mode="{mode}"</code> · {shown ? "showing" : "hidden"}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
