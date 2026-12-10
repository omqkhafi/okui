import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The chevron is the default. indicatorPosition moves it, indicator={false} removes it, and a node
// of your own replaces it: it is not turned, and answers the state with group-data-open/collapsible-trigger.
export default function CollapsibleIndicatorExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Collapsible
        onOpenChange={(value) => outcome(value, "collapsible")} // @outcome
        variant="outline"
      >
        <CollapsibleTrigger indicatorPosition="start">Indicator at the start</CollapsibleTrigger>
        <CollapsiblePanel>The chevron comes first, on the side the page starts.</CollapsiblePanel>
      </Collapsible>
      <Collapsible
        onOpenChange={(value) => outcome(value, "collapsible 2")} // @outcome
        variant="outline"
      >
        <CollapsibleTrigger indicator={false}>No indicator</CollapsibleTrigger>
        <CollapsiblePanel>
          The trigger still says whether it is open, with aria-expanded.
        </CollapsiblePanel>
      </Collapsible>
      <Collapsible
        onOpenChange={(value) => outcome(value, "collapsible 3")} // @outcome
        variant="outline"
      >
        <CollapsibleTrigger
          indicator={
            <>
              <Icon
                icon={Add01Icon}
                className="size-4 group-data-open/collapsible-trigger:hidden"
              />
              <Icon
                icon={MinusSignIcon}
                className="hidden size-4 group-data-open/collapsible-trigger:block"
              />
            </>
          }
        >
          Plus and minus
        </CollapsibleTrigger>
        <CollapsiblePanel>Your own indicator swaps by the state of the trigger.</CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
