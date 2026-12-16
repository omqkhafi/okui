"use client";

import { Button } from "@/components/okui/button";
import {
  Collapsible,
  CollapsibleIndicator,
  CollapsiblePanel,
  CollapsibleTrigger,
  useCollapsible,
} from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// useCollapsible reads the state of the collapsible around it and changes it, from any part inside:
// here the trigger text follows `open`, and a button in the panel closes it. `render` makes the
// trigger a Button, and CollapsibleIndicator places the chevron inside it.
function Details() {
  const { open, setOpen } = useCollapsible();

  return (
    <>
      <div className="flex items-center justify-between gap-4 min-h-(--ok-collapsible-row) px-(--ok-collapsible-x)">
        <span className="text-sm font-medium">Additional information</span>
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />} indicator={false}>
          {open ? "Hide details" : "Show details"}
          <CollapsibleIndicator />
        </CollapsibleTrigger>
      </div>
      <CollapsiblePanel className="flex flex-col items-start gap-3 pt-3 text-sm">
        <p>Keep extra information tucked away until you need it.</p>
        <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
          Close details
        </Button>
      </CollapsiblePanel>
    </>
  );
}

export default function CollapsibleUseCollapsibleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="soft"
      className="w-full max-w-sm"
    >
      <Details />
    </Collapsible>
  );
}
