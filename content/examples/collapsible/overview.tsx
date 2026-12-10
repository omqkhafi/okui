import {
  Collapsible,
  CollapsibleDescription,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
} from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A title and a line under it say what is inside before the panel opens.
export default function CollapsibleOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="outline"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>
        <CollapsibleTitle>Order #4189</CollapsibleTitle>
        <CollapsibleDescription>3 items, $84.00</CollapsibleDescription>
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="flex justify-between gap-4 py-1">
          <span>Linen shirt</span>
          <span className="tabular-nums">48.00</span>
        </div>
        <div className="flex justify-between gap-4 py-1">
          <span>Canvas tote</span>
          <span className="tabular-nums">18.00</span>
        </div>
        <div className="flex justify-between gap-4 py-1">
          <span>Wool socks</span>
          <span className="tabular-nums">18.00</span>
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
