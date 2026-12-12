import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Content below a visible summary: the summary stays outside the collapsible, the rest folds away.
export default function CollapsibleShowMoreExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-1 text-sm">
      <p>Our team ships a release every Tuesday, with notes for each change.</p>
      <Collapsible
        onOpenChange={outcome} // @outcome
      >
        <CollapsiblePanel>
          <p>
            Fixes go out the same day. Larger changes wait for the next release, and breaking ones
            are announced a month before.
          </p>
        </CollapsiblePanel>
        <CollapsibleTrigger indicator={false} className="text-primary">
          {(state) => (state.open ? "Show less" : "Read more")}
        </CollapsibleTrigger>
      </Collapsible>
    </div>
  );
}
