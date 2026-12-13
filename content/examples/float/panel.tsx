"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";
import { Icon } from "@/components/okui/icon";
import { CloseIcon } from "@/lib/okui/icons/close";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";

// A launcher and the panel it opens, in one float.
export default function FloatPanelExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <Float anchor="container" className="flex flex-col items-end gap-2">
        {open ? (
          <section
            id="float-help"
            aria-label="Help"
            className="w-56 rounded-(--ok-radius-surface) border border-border bg-card p-3 text-sm shadow-lg"
          >
            <h3 className="font-medium">Need help?</h3>
            <p className="mt-1 text-muted-foreground">Ask us anything about your account.</p>
            <Button size="sm" className="mt-3">
              Start a chat
            </Button>
          </section>
        ) : null}
        <Button
          size="icon-lg"
          className="shadow-lg"
          aria-label="Help"
          aria-expanded={open}
          aria-controls="float-help"
          onClick={() => setOpen((value) => !value)}
        >
          <Icon icon={open ? CloseIcon : HelpCircleIcon} />
        </Button>
      </Float>
    </div>
  );
}
