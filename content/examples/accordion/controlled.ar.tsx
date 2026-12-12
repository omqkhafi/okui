"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";

// value and onValueChange control which items are open. details.reason says why it changed, and
// details.cancel() stops it: here the security item asks before it closes.
export default function AccordionControlledExample() {
  const [value, setValue] = useState<string[]>(["account"]);
  const [reason, setReason] = useState("");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        المفتوح: {value.join(", ") || "-"} · آخر تغيير: {reason || "-"}
      </p>
      <Accordion
        variant="outline"
        value={value}
        onValueChange={(next, details) => {
          if (
            value.includes("security") &&
            !next.includes("security") &&
            !window.confirm("هل تغلق إعدادات الأمان؟")
          ) {
            details.cancel();
            return;
          }
          setValue(next);
          setReason(details.reason);
        }}
      >
        <AccordionItem value="account">
          <AccordionHeader>
            <AccordionTrigger>الحساب</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>اسمك وبريدك وصورتك.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="security">
          <AccordionHeader>
            <AccordionTrigger>الأمان</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>كلمة مرورك والتحقق بخطوتين.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
