import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// The surface follows the item under the pointer, and goes back to the checked one when the
// pointer leaves. It passes over disabled items.
export default function SegmentedControlHoverExample() {
  return (
    <SegmentedControl aria-label="Section" followHover defaultValue="overview">
      <SegmentedControlItem value="overview">Overview</SegmentedControlItem>
      <SegmentedControlItem value="activity">Activity</SegmentedControlItem>
      <SegmentedControlItem value="settings">Settings</SegmentedControlItem>
    </SegmentedControl>
  );
}
