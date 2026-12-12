import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// soft is a quiet fill with no edge, for a page of its own color.
export default function CollapsibleVariantSoftExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="soft"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
      <CollapsiblePanel>
        Orders leave the warehouse within two working days and arrive in three to five.
      </CollapsiblePanel>
    </Collapsible>
  );
}
