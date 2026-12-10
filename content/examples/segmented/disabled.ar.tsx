import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// `disabled` on the control stops all of it. On one item, the arrow keys skip it, and it can be
// neither focused nor checked.
export default function SegmentedDisabledExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="السمة" defaultValue="system" disabled>
        <SegmentedItem value="light">فاتحة</SegmentedItem>
        <SegmentedItem value="dark">داكنة</SegmentedItem>
        <SegmentedItem value="system">النظام</SegmentedItem>
      </Segmented>
      <Segmented aria-label="دورة الفوترة" defaultValue="monthly">
        <SegmentedItem value="monthly">شهريًا</SegmentedItem>
        <SegmentedItem value="yearly">سنويًا</SegmentedItem>
        <SegmentedItem value="lifetime" disabled>
          مدى الحياة
        </SegmentedItem>
      </Segmented>
    </div>
  );
}
