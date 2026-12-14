"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// A group that arrives together arrives in order. Each member says its place as `--ok-i`, the
// group says it has arrived with `data-enter`, and `ok-rise` waits that many `--ok-stagger-step`s.
// Nothing plays on the first paint, only once the person has asked for the list.
const STEPS = ["Draft", "Review", "Approve", "Publish"];

export default function MicroStaggerExample() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Button variant="secondary" onClick={() => setRound((now) => now + 1)}>
        {round === 0 ? "Show the steps" : "Show them again"}
      </Button>
      {round > 0 ? (
        <ul key={round} className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          {STEPS.map((step, index) => (
            <li
              key={step}
              data-enter=""
              style={{ "--ok-i": index } as React.CSSProperties}
              className="ok-rise rounded-(--ok-radius-control) bg-muted px-3 py-2"
            >
              {step}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
