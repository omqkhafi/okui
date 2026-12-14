"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Kbd } from "@/components/okui/kbd";
import { UndoToaster, useUndoToast } from "@/components/okui/undo-toast";

const KEYS = [
  { label: "Default", value: "mod+z" },
  { label: "Alt + Z", value: "alt+z" },
  { label: "Off", value: false },
] as const;

// The shortcut undoes while the toast shows, from anywhere on the page, and never inside a text
// field, which keeps its own undo. The button shows it and tells assistive technology about it.
// Focus is not moved: a screen reader hears the shortcut in the announcement.
export default function UndoToastShortcutExample() {
  const [keys, setKeys] = React.useState<string | false>("mod+z");
  const undo = useUndoToast({ duration: 10_000 });

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <div className="flex gap-2">
        {KEYS.map((option) => (
          <Button
            key={option.label}
            size="sm"
            variant={keys === option.value ? "default" : "secondary"}
            aria-pressed={keys === option.value}
            onClick={() => setKeys(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <Button
        variant="secondary"
        onClick={() => undo.push({ key: String(Date.now()), item: null })}
      >
        Delete a draft
      </Button>
      <input
        aria-label="Notes"
        placeholder="Type here: the field keeps its own undo"
        className="h-(--ok-control-md) w-full rounded-(--ok-radius-control) border border-(--ok-edge) [--ok-edge:var(--border-strong,var(--border))] px-2.5 text-sm"
      />
      <p className="text-sm text-muted-foreground">
        {keys ? <Kbd keys={keys} size="sm" /> : "No shortcut"}
      </p>
      <UndoToaster controller={undo} undoShortcut={keys} />
    </div>
  );
}
