import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Content below a visible summary: the summary stays outside the collapsible, the rest folds away.
export default function CollapsibleShowMoreExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-1 text-sm">
      <p>يصدر فريقنا إصدارًا كل ثلاثاء، مع ملاحظات لكل تغيير.</p>
      <Collapsible
        onOpenChange={outcome} // @outcome
      >
        <CollapsiblePanel>
          <p>
            تصدر الإصلاحات في اليوم نفسه. وتنتظر التغييرات الأكبر الإصدار التالي، وتُعلن التغييرات
            الكاسرة قبل شهر.
          </p>
        </CollapsiblePanel>
        <CollapsibleTrigger indicator={false} className="text-primary">
          {(state) => (state.open ? "عرض أقل" : "اقرأ المزيد")}
        </CollapsibleTrigger>
      </Collapsible>
    </div>
  );
}
