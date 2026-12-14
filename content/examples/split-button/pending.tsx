"use client";

import { useEffect, useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { SplitButton } from "@/components/okui/split-button";

const REQUESTS = ["Fix the date picker", "Add Arabic numerals", "Update the docs"];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The main half is a Button, so a Promise from `onClick` shows the loading text and then the
// success text. The chevron is closed while it runs.
export default function SplitButtonPendingExample() {
  const [merged, setMerged] = useState<string[]>([]);
  const [fresh, setFresh] = useState<number>();
  const busy = useRef(false);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const merge = async (how: string) => {
    if (busy.current || merged.length === REQUESTS.length) return;
    busy.current = true;
    setRunning(true);
    await wait(1600);
    busy.current = false;
    setRunning(false);
    setFresh(merged.length);
    setMerged([...merged, how]);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFresh(undefined), 2000);
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-end gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <ul aria-label="Pull requests" className="flex w-full flex-col gap-2 text-sm">
        {REQUESTS.map((title, n) => (
          <li
            key={title}
            className="relative flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 bg-muted/50"
          >
            {fresh === n ? <Beam once tone="success" /> : null}
            <span>{title}</span>
            <span className={merged[n] ? "font-medium text-success" : "text-muted-foreground"}>
              {merged[n] ?? (running && n === merged.length ? "Merging…" : "Open")}
            </span>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {merged.length ? `${REQUESTS[merged.length - 1]}: ${merged.at(-1)}` : ""}
      </p>
      <div className="flex gap-2">
        {merged.length === REQUESTS.length ? (
          <Button variant="ghost" onClick={() => setMerged([])}>
            Start over
          </Button>
        ) : null}
        <SplitButton
          items={[
            { value: "Squashed", label: "Squash and merge" },
            { value: "Rebased", label: "Rebase and merge" },
          ]}
          loadingText="Merging"
          successText="Merged"
          onClick={() => merge("Merged")}
          onAction={merge}
        >
          Merge
        </SplitButton>
      </div>
    </div>
  );
}
