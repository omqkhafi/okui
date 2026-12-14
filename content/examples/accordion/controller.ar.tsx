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
          توسيع الكل
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.closeAll()}>
          طي الكل
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.open("billing")}>
          افتح الفواتير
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
            <AccordionTrigger>الإشعارات</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>اختر ما نراسلك بشأنه.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="privacy">
          <AccordionHeader>
            <AccordionTrigger>الخصوصية</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>راجع من يستطيع رؤية نشاطك.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="billing">
          <AccordionHeader>
            <AccordionTrigger>الفواتير</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>حدّث طريقة الدفع.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
