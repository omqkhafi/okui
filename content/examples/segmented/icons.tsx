import { GridViewIcon, LeftToRightListBulletIcon, Layout01Icon } from "@hugeicons/core-free-icons";

import { Segmented, SegmentedItem } from "@/components/okui/segmented";

// An item with an icon and text, and a control of icons alone. An item with no text needs an
// aria-label: it is the only name a screen reader has.
export default function SegmentedIconsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="View" defaultValue="list">
        <SegmentedItem value="list" icon={LeftToRightListBulletIcon}>
          List
        </SegmentedItem>
        <SegmentedItem value="grid" icon={GridViewIcon}>
          Grid
        </SegmentedItem>
        <SegmentedItem value="board" icon={Layout01Icon}>
          Board
        </SegmentedItem>
      </Segmented>
      <Segmented aria-label="View" defaultValue="grid">
        <SegmentedItem value="list" icon={LeftToRightListBulletIcon} aria-label="List" />
        <SegmentedItem value="grid" icon={GridViewIcon} aria-label="Grid" />
        <SegmentedItem value="board" icon={Layout01Icon} aria-label="Board" />
      </Segmented>
    </div>
  );
}
