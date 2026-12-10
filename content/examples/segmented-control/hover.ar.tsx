import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// The surface follows the item under the pointer, and goes back to the checked one when the
// pointer leaves. It passes over disabled items.
export default function SegmentedControlHoverExample() {
  return (
    <SegmentedControl aria-label="القسم" followHover defaultValue="overview">
      <SegmentedControlItem value="overview">نظرة عامة</SegmentedControlItem>
      <SegmentedControlItem value="activity">النشاط</SegmentedControlItem>
      <SegmentedControlItem value="settings">الإعدادات</SegmentedControlItem>
    </SegmentedControl>
  );
}
