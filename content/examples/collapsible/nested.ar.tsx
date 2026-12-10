import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// A collapsible inside the panel of another. Each has its own trigger and its own state.
export default function CollapsibleNestedExample() {
  return (
    <Collapsible variant="outline" defaultOpen className="w-full max-w-sm">
      <CollapsibleTrigger>التوثيق</CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="flex flex-col gap-2">
          <Collapsible variant="soft" size="sm">
            <CollapsibleTrigger>البدء</CollapsibleTrigger>
            <CollapsiblePanel>ثبّت، ثم أضف السجل.</CollapsiblePanel>
          </Collapsible>
          <Collapsible variant="soft" size="sm">
            <CollapsibleTrigger>التخصيص</CollapsibleTrigger>
            <CollapsiblePanel>الألوان ونصف القطر والحركة تأتي من الرموز.</CollapsiblePanel>
          </Collapsible>
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
