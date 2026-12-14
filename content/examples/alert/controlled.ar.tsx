"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { Button } from "@/components/okui/button";

// open and onOpenChange control it: the page decides when it is shown, and a close button asks.
export default function AlertControlledExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "إخفاء التنبيه" : "إظهار التنبيه"}
      </Button>
      <Alert tone="success" dismissible open={open} onOpenChange={setOpen}>
        <AlertTitle>تم نشر التغييرات</AlertTitle>
        <AlertDescription>يرى كل من لديه الرابط النسخة الجديدة.</AlertDescription>
      </Alert>
    </div>
  );
}
