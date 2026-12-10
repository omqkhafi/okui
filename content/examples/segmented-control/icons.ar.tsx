import { GridViewIcon, LeftToRightListBulletIcon, Layout01Icon } from "@hugeicons/core-free-icons";

import { SegmentedControl, SegmentedControlItem } from "@/components/okui/segmented-control";

// An item with an icon and text, and a control of icons alone. An item with no text needs an
// aria-label: it is the only name a screen reader has.
export default function SegmentedControlIconsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <SegmentedControl aria-label="العرض" defaultValue="list">
        <SegmentedControlItem value="list" icon={LeftToRightListBulletIcon}>
          قائمة
        </SegmentedControlItem>
        <SegmentedControlItem value="grid" icon={GridViewIcon}>
          شبكة
        </SegmentedControlItem>
        <SegmentedControlItem value="board" icon={Layout01Icon}>
          لوحة
        </SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="العرض" defaultValue="grid">
        <SegmentedControlItem value="list" icon={LeftToRightListBulletIcon} aria-label="قائمة" />
        <SegmentedControlItem value="grid" icon={GridViewIcon} aria-label="شبكة" />
        <SegmentedControlItem value="board" icon={Layout01Icon} aria-label="لوحة" />
      </SegmentedControl>
    </div>
  );
}
