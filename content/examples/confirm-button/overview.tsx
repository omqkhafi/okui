"use client";

import { useState } from "react";

import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { Segmented } from "@/components/okui/segmented";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { TrashIcon } from "@/lib/okui/icons/trash";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Mode = "click" | "hold" | "countdown";
type Outcome = "succeeds" | "fails";

// The button turns into its own question. Pick how it is answered, and whether the work succeeds.
export default function ConfirmButtonOverviewExample() {
  const [mode, setMode] = useState<Mode>("click");
  const [outcome, setOutcome] = useState<Outcome>("succeeds");

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex items-center gap-4">
        <span className="inline-flex items-center gap-2 font-medium">
          <Icon icon={FolderIcon} className="text-muted-foreground" />
          Northwind redesign
        </span>
        <ConfirmButton
          variant="destructive"
          label="Delete project"
          icon={<Icon icon={TrashIcon} />}
          prompt="Delete project?"
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          doneLabel="Deleted"
          errorLabel="Couldn’t delete"
          countdownLabel="Deleting in"
          holdToConfirm={mode === "hold"}
          countdown={mode === "countdown"}
          timeoutProgress
          onConfirm={async () => {
            await wait(1200);
            if (outcome === "fails") throw new Error("Network");
          }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Segmented
          aria-label="How it is answered"
          value={mode}
          onValueChange={(next) => next && setMode(next as Mode)}
          options={[
            { value: "click", label: "Click" },
            { value: "hold", label: "Hold" },
            { value: "countdown", label: "Countdown" },
          ]}
        />
        <Segmented
          aria-label="What the work does"
          value={outcome}
          onValueChange={(next) => next && setOutcome(next as Outcome)}
          options={[
            { value: "succeeds", label: "Succeeds" },
            { value: "fails", label: "Fails" },
          ]}
        />
      </div>
    </div>
  );
}
