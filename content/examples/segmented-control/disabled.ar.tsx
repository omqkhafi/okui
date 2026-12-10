import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// `disabled` on the control stops all of it. On one item, the arrow keys skip it, and it can be
// neither focused nor checked.
export default function SegmentedControlDisabledExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <SegmentedControl aria-label="السمة" defaultValue="system" disabled>
        <SegmentedControlItem value="light">فاتحة</SegmentedControlItem>
        <SegmentedControlItem value="dark">داكنة</SegmentedControlItem>
        <SegmentedControlItem value="system">النظام</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="دورة الفوترة" defaultValue="monthly">
        <SegmentedControlItem value="monthly">شهريًا</SegmentedControlItem>
        <SegmentedControlItem value="yearly">سنويًا</SegmentedControlItem>
        <SegmentedControlItem value="lifetime" disabled>
          مدى الحياة
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}
