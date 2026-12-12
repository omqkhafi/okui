import {
  Collapsible,
  CollapsibleDescription,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
} from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// disabled stops the trigger from opening or closing it. The trigger stays in the tab order and says
// aria-disabled, so a person can still find it and hear why.
export default function CollapsibleDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="outline"
      disabled
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>
        <CollapsibleTitle>Gift options</CollapsibleTitle>
        <CollapsibleDescription>Not available for this order</CollapsibleDescription>
      </CollapsibleTrigger>
      <CollapsiblePanel>Add a gift message and wrapping.</CollapsiblePanel>
    </Collapsible>
  );
}
