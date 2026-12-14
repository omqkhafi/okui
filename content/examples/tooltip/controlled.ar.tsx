"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// `open` and `onOpenChange` control it. Every change has a reason, and `details.cancel()` stops it.
export default function TooltipControlledExample() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex items-center gap-3">
      <Tooltip open={open} onOpenChange={(next) => setOpen(next)}>
        <TooltipTrigger render={<Button variant="secondary" />}>مشاركة</TooltipTrigger>
        <TooltipContent>يمكن لأي شخص لديه الرابط أن يطّلع عليه</TooltipContent>
      </Tooltip>
      <Button variant="ghost" aria-pressed={open} onClick={() => setOpen((on) => !on)}>
        {open ? "أغلق" : "افتح"}
      </Button>
    </div>
  );
}
