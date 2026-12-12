import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// outline puts an edge around the trigger and the panel.
export default function CollapsibleVariantOutlineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="outline"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>تفاصيل الشحن</CollapsibleTrigger>
      <CollapsiblePanel>
        تغادر الطلبات المستودع خلال يومي عمل وتصل خلال ثلاثة إلى خمسة أيام.
      </CollapsiblePanel>
    </Collapsible>
  );
}
