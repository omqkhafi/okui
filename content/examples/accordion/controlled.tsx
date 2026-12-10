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
        Open: {value.join(", ") || "-"} · Last change: {reason || "-"}
      </p>
      <Accordion
        variant="outline"
        value={value}
        onValueChange={(next, details) => {
          if (
            value.includes("security") &&
            !next.includes("security") &&
            !window.confirm("Close the security settings?")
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
            <AccordionTrigger>Account</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Your name, email and photo.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="security">
          <AccordionHeader>
            <AccordionTrigger>Security</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Your password and two-factor authentication.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
