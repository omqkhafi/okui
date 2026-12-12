"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ConfirmMorph, type ConfirmMorphReason } from "@/components/okui/confirm-morph";

// `open` and `onOpenChange` put the question under your control. `reason` says why it closed.
export default function ConfirmMorphControlledExample() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ConfirmMorphReason | null>(null);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          اسأل من الخارج
        </Button>
        <ConfirmMorph
          variant="outline"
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
