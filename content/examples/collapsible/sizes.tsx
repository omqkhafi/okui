import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// size sets the text and the padding of the trigger and the panel together.
export default function CollapsibleSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Collapsible
          onOpenChange={outcome} // @outcome
          key={size}
          variant="outline"
          size={size}
        >
          <CollapsibleTrigger>{size}</CollapsibleTrigger>
          <CollapsiblePanel>The panel follows the size of its trigger.</CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  );
}
