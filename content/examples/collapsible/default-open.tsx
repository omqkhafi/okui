import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// defaultOpen starts it open and leaves it uncontrolled. An open panel on the first paint does not animate.
export default function CollapsibleDefaultOpenExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="outline"
      defaultOpen
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>What is included</CollapsibleTrigger>
      <CollapsiblePanel>One year of updates, email support, and every template.</CollapsiblePanel>
    </Collapsible>
  );
}
