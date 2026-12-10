import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// soft is a quiet fill with no edge, for a page of its own color.
export default function CollapsibleVariantSoftExample() {
  return (
    <Collapsible variant="soft" className="w-full max-w-sm">
      <CollapsibleTrigger>تفاصيل الشحن</CollapsibleTrigger>
      <CollapsiblePanel>
        تغادر الطلبات المستودع خلال يومي عمل وتصل خلال ثلاثة إلى خمسة أيام.
      </CollapsiblePanel>
    </Collapsible>
  );
}
