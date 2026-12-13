import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { AppsIcon } from "@/lib/okui/icons/apps";
import { LayoutDashboardIcon } from "@/lib/okui/icons/layout-dashboard";
import { ListIcon } from "@/lib/okui/icons/list";

// An item with an icon and text, and a control of icons alone. An item with no text needs an
// aria-label: it is the only name a screen reader has.
export default function SegmentedIconsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented aria-label="العرض" defaultValue="list">
        <SegmentedItem value="list" icon={ListIcon}>
          قائمة
        </SegmentedItem>
        <SegmentedItem value="grid" icon={AppsIcon}>
          شبكة
        </SegmentedItem>
        <SegmentedItem value="board" icon={LayoutDashboardIcon}>
          لوحة
        </SegmentedItem>
      </Segmented>
      <Segmented aria-label="العرض" defaultValue="grid">
        <SegmentedItem value="list" icon={ListIcon} aria-label="قائمة" />
        <SegmentedItem value="grid" icon={AppsIcon} aria-label="شبكة" />
        <SegmentedItem value="board" icon={LayoutDashboardIcon} aria-label="لوحة" />
      </Segmented>
    </div>
  );
}
