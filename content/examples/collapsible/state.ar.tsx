import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// The trigger takes a function that reads the state, so its text can follow it.
export default function CollapsibleStateExample() {
  return (
    <Collapsible className="w-full max-w-sm">
      <CollapsibleTrigger indicatorPosition="start" className="text-sm text-primary">
        {(state) => (state.open ? "عرض أقل" : "عرض المزيد")}
      </CollapsibleTrigger>
      <CollapsiblePanel>
        يبقى المحتوى القابل للطي خارج ترتيب التبويب وهو مغلق، فيبقى مسار التبويب قصيرًا في الصفحة
        الطويلة.
      </CollapsiblePanel>
    </Collapsible>
  );
}
