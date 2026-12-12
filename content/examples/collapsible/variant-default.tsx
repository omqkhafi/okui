import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The default has no surface: it sits in the flow of the page, flush with the text around it.
export default function CollapsibleVariantDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="default"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
      <CollapsiblePanel>
        Orders leave the warehouse within two working days and arrive in three to five.
      </CollapsiblePanel>
    </Collapsible>
  );
}
