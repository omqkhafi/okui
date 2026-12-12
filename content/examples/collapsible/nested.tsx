import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A collapsible inside the panel of another. Each has its own trigger and its own state.
export default function CollapsibleNestedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={(value) => outcome(value, "collapsible")} // @outcome
      variant="outline"
      defaultOpen
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>Documentation</CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="flex flex-col gap-2">
          <Collapsible
            onOpenChange={(value) => outcome(value, "collapsible 2")} // @outcome
            variant="soft"
            size="sm"
          >
            <CollapsibleTrigger>Getting started</CollapsibleTrigger>
            <CollapsiblePanel>Install, then add the registry.</CollapsiblePanel>
          </Collapsible>
          <Collapsible
            onOpenChange={(value) => outcome(value, "collapsible 3")} // @outcome
            variant="soft"
            size="sm"
          >
            <CollapsibleTrigger>Theming</CollapsibleTrigger>
            <CollapsiblePanel>Colors, radius and motion come from tokens.</CollapsiblePanel>
          </Collapsible>
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
