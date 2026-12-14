"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ConfirmButton, type ConfirmButtonReason } from "@/components/okui/confirm-button";

// `open` and `onOpenChange` put the question under your control. `reason` says why it closed.
export default function ConfirmButtonControlledExample() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ConfirmButtonReason | null>(null);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          اسأل من الخارج
        </Button>
        <ConfirmButton
          variant="secondary"
          label="إعادة ضبط الإعدادات"
          prompt="إعادة ضبط كل الإعدادات؟"
          open={open}
          onOpenChange={(next, details) => {
            setOpen(next);
            if (!next) setReason(details.reason);
          }}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {open ? "يسأل" : "في وضع السكون"}
        {reason ? ` ({reason})` : ""}
      </p>
    </div>
  );
}
