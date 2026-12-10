import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// The surface follows the item under the pointer, and goes back to the checked one when the
// pointer leaves. It passes over disabled items.
export default function SegmentedHoverExample() {
  return (
    <Segmented aria-label="Section" followHover defaultValue="overview">
      <SegmentedItem value="overview">Overview</SegmentedItem>
      <SegmentedItem value="activity">Activity</SegmentedItem>
      <SegmentedItem value="settings">Settings</SegmentedItem>
    </Segmented>
  );
}
