import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// `disabled` on the control stops all of it. On one item, the arrow keys skip it, and it can be
// neither focused nor checked.
export default function SegmentedDisabledExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="Theme" defaultValue="system" disabled>
        <SegmentedItem value="light">Light</SegmentedItem>
        <SegmentedItem value="dark">Dark</SegmentedItem>
        <SegmentedItem value="system">System</SegmentedItem>
      </Segmented>
      <Segmented aria-label="Billing period" defaultValue="monthly">
        <SegmentedItem value="monthly">Monthly</SegmentedItem>
        <SegmentedItem value="yearly">Yearly</SegmentedItem>
        <SegmentedItem value="lifetime" disabled>
          Lifetime
        </SegmentedItem>
      </Segmented>
    </div>
  );
}
