"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

type Motion = "spring" | "bouncy" | "ease" | "none";

// motion sets how the height travels, and with it every item below the one that opens.
// A closing panel always uses the quick ease-out, and reduced motion removes the travel.
export default function AccordionMotionExample() {
  const outcome = useOutcome(); // @outcome
  const [motion, setMotion] = useState<Motion>("spring");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ToggleGroup
        size="sm"
        variant="outline"
        aria-label="الحركة"
        value={[motion]}
        deselectable={false}
        onValueChange={(value) => setMotion(value[0] as Motion)}
      >
        <ToggleGroupItem value="spring">نابض</ToggleGroupItem>
        <ToggleGroupItem value="bouncy">مرتد</ToggleGroupItem>
        <ToggleGroupItem value="ease">تسارع</ToggleGroupItem>
        <ToggleGroupItem value="none">بلا</ToggleGroupItem>
      </ToggleGroup>
      <Accordion
        onValueChange={outcome} // @outcome
        variant="cards"
        motion={motion}
      >
        {[1, 2, 3].map((n) => (
          <AccordionItem key={n} value={String(n)}>
            <AccordionHeader>
              <AccordionTrigger>القسم {n}</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>افتح قسمًا وانظر كيف تتحرك الأقسام تحته مع الارتفاع.</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
