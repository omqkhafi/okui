import { Icon } from "@/components/okui/icon";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SettingsIcon } from "@/lib/okui/icons/settings";

// `collapsible` lets the panel fold below its `minSize` down to `collapsedSize`: drag it past the
// middle of the way, or press Enter or double-click the handle. Here it folds to a rail of icons.
export default function ResizableCollapsibleExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize={30} minSize={25} collapsible collapsedSize="48px">
          <ul className="m-0 flex list-none flex-col gap-1 p-2">
            {[
              [FolderIcon, "الملفات"],
              [SearchIcon, "بحث"],
              [SettingsIcon, "الإعدادات"],
            ].map(([icon, label]) => (
              <li
                key={label as string}
                className="flex h-8 items-center gap-2 px-2.5 whitespace-nowrap"
              >
                <Icon icon={icon as never} size={16} className="shrink-0" />
                <span className="in-data-collapsed:hidden">{label as string}</span>
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="تغيير حجم الشريط الجانبي" />
        <ResizablePanel minSize={40}>
          <div className="p-4">
            <h3 className="m-0 text-sm font-semibold">README.md</h3>
            <p className="m-0 text-muted-foreground">آخر تعديل اليوم</p>
          </div>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
