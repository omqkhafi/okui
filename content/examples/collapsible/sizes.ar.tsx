import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// size sets the text and the padding of the trigger and the panel together.
export default function CollapsibleSizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Collapsible key={size} variant="outline" size={size}>
          <CollapsibleTrigger>{size}</CollapsibleTrigger>
          <CollapsiblePanel>تتبع اللوحة حجم زنادها.</CollapsiblePanel>
        </Collapsible>
      ))}
    </div>
  );
}
