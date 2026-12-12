import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// motion sets how the height travels: a soft spring (the default), the standard ease, or none.
// A closing panel always uses the quick ease-out, and reduced motion removes the travel.
export default function CollapsibleMotionExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["spring", "ease", "none"] as const).map((motion) => (
        <Collapsible
          onOpenChange={outcome} // @outcome
          key={motion}
          variant="outline"
          motion={motion}
        >
          <CollapsibleTrigger>{motion}</CollapsibleTrigger>
          <CollapsiblePanel>Open and close it to compare how the height travels.</CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  );
}
