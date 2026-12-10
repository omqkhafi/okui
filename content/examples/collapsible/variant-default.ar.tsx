import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The default has no surface: it sits in the flow of the page, flush with the text around it.
export default function CollapsibleVariantDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={outcome} // @outcome
      variant="default"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>تفاصيل الشحن</CollapsibleTrigger>
      <CollapsiblePanel>
        تغادر الطلبات المستودع خلال يومي عمل وتصل خلال ثلاثة إلى خمسة أيام.
      </CollapsiblePanel>
    </Collapsible>
  );
}
