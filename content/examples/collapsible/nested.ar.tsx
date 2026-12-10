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
      <CollapsibleTrigger>التوثيق</CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="flex flex-col gap-2">
          <Collapsible
            onOpenChange={(value) => outcome(value, "collapsible 2")} // @outcome
            variant="soft"
            size="sm"
          >
            <CollapsibleTrigger>البدء</CollapsibleTrigger>
            <CollapsiblePanel>ثبّت، ثم أضف السجل.</CollapsiblePanel>
          </Collapsible>
          <Collapsible
            onOpenChange={(value) => outcome(value, "collapsible 3")} // @outcome
            variant="soft"
            size="sm"
          >
            <CollapsibleTrigger>التخصيص</CollapsibleTrigger>
            <CollapsiblePanel>الألوان ونصف القطر والحركة تأتي من الرموز.</CollapsiblePanel>
          </Collapsible>
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
