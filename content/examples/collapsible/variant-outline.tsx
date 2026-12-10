import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// outline puts an edge around the trigger and the panel.
export default function CollapsibleVariantOutlineExample() {
  return (
    <Collapsible variant="outline" className="w-full max-w-sm">
      <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
      <CollapsiblePanel>
        Orders leave the warehouse within two working days and arrive in three to five.
      </CollapsiblePanel>
    </Collapsible>
  );
}
