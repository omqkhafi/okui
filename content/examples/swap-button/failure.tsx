"use client";

import { useRef, useState } from "react";

import { SwapButton } from "@/components/okui/swap-button";
import { BookmarkAddIcon } from "@/lib/okui/icons/bookmark-add";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The first press fails and every other one after it, so both endings can be seen.
export default function SwapButtonFailureExample() {
  const presses = useRef(0);
  const [result, setResult] = useState<"saved" | "failed">();

  async function save() {
    presses.current += 1;
    setResult(undefined);
    await wait(1000);
    if (presses.current % 2 === 1) {
      setResult("failed");
      throw new Error("Could not save");
    }
    setResult("saved");
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 text-sm shadow-md">
      <div
        role="status"
        className={`flex w-full justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 transition-colors duration-700 motion-reduce:transition-none ${result === "saved" ? "bg-success/15" : result === "failed" ? "bg-destructive/15" : "bg-muted/50"}`}
      >
        <span>The Book of Optics</span>
        <span
          className={
            result === "saved"
              ? "font-medium text-success"
              : result === "failed"
                ? "font-medium text-destructive"
                : "text-muted-foreground"
          }
        >
          {result === "saved"
            ? "In your library"
            : result === "failed"
              ? "Server did not answer"
              : "Not saved"}
        </span>
      </div>
      <SwapButton
        variant="secondary"
        states={[
          { value: "add", label: "Add to library", icon: BookmarkAddIcon },
          { value: "added", label: "Added", tone: "success" },
        ]}
        errorText="Not saved, try again"
        onAction={(next) => (next.value === "added" ? save() : setResult(undefined))}
      />
    </div>
  );
}
