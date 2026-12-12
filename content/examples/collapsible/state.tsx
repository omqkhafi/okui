import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The trigger takes a function that reads the state, so its text can follow it.
export default function CollapsibleStateExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger indicatorPosition="start" className="text-sm text-primary">
        {(state) => (state.open ? "Show less" : "Show more")}
      </CollapsibleTrigger>
      <CollapsiblePanel>
        Collapsible content stays out of the tab order while it is closed, so a long page keeps a
        short tab path.
      </CollapsiblePanel>
    </Collapsible>
  );
}
