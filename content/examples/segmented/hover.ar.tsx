import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// The surface follows the item under the pointer, and goes back to the checked one when the
// pointer leaves. It passes over disabled items.
export default function SegmentedHoverExample() {
  return (
    <Segmented aria-label="القسم" followHover defaultValue="overview">
      <SegmentedItem value="overview">نظرة عامة</SegmentedItem>
      <SegmentedItem value="activity">النشاط</SegmentedItem>
      <SegmentedItem value="settings">الإعدادات</SegmentedItem>
    </Segmented>
  );
}
