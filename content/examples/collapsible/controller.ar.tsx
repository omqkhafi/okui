"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  createCollapsibleController,
} from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A controller opens, closes and toggles it from anywhere, and can move focus to the trigger.
// Create one controller for each mounted collapsible.
export default function CollapsibleControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [controller] = useState(createCollapsibleController);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => controller.open()}>
          فتح
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.close()}>
          إغلاق
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.toggle()}>
          تبديل
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.focus()}>
          ركّز على الزناد
        </Button>
      </div>
      <Collapsible
        onOpenChange={outcome} // @outcome
        variant="outline"
        controller={controller}
      >
        <CollapsibleTrigger>ملاحظات الإصدار</CollapsibleTrigger>
        <CollapsiblePanel>
          <Button size="sm" onClick={() => controller.close()}>
            تم
          </Button>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
