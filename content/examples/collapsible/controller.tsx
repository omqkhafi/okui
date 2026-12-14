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
          Open
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.close()}>
          Close
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.toggle()}>
          Toggle
        </Button>
        <Button size="sm" variant="secondary" onClick={() => controller.focus()}>
          Focus the trigger
        </Button>
      </div>
      <Collapsible
        onOpenChange={outcome} // @outcome
        variant="outline"
        controller={controller}
      >
        <CollapsibleTrigger>Release notes</CollapsibleTrigger>
        <CollapsiblePanel>
          <Button size="sm" onClick={() => controller.close()}>
            Done
          </Button>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
