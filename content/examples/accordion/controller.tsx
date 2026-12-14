"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  createAccordionController,
} from "@/components/okui/accordion";
import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A controller opens and closes items from anywhere: one item, all of them (with multiple), or none,
// and moves focus to a trigger. Create one controller for each mounted accordion.
export default function AccordionControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [controller] = useState(createAccordionController);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => controller.openAll()}>
          Expand all
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.closeAll()}>
          Collapse all
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.open("billing")}>
          Open billing
        </Button>
      </div>
      <Accordion
        onValueChange={outcome} // @outcome
        multiple
        variant="outline"
        controller={controller}
      >
        <AccordionItem value="notifications">
          <AccordionHeader>
            <AccordionTrigger>Notifications</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Choose what we email you about.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="privacy">
          <AccordionHeader>
            <AccordionTrigger>Privacy</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Review who can see your activity.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="billing">
          <AccordionHeader>
            <AccordionTrigger>Billing</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Update your payment method.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
