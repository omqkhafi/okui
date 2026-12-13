import { Icon } from "@/components/okui/icon";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SettingsIcon } from "@/lib/okui/icons/settings";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// A workspace: a sidebar that folds to a rail, an editor, and a terminal under it. The layout is
// saved when a drag or a key ends.
export default function ResizableContextEditorExample() {
  return (
    <div className="h-80 w-full max-w-3xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable autoSaveId="okui-docs-editor">
        <ResizablePanel
          id="editor-sidebar"
          defaultSize={26}
          minSize={18}
          collapsible
          collapsedSize="48px"
        >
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
        <ResizablePanel id="editor-main" minSize={40}>
          <Resizable orientation="vertical">
            <ResizablePanel id="editor-code" defaultSize={65} minSize={30}>
              <Pane title="page.tsx" hint="حُفظ الآن" />
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="تغيير حجم الطرفية" />
            <ResizablePanel id="editor-terminal" defaultSize={35} minSize={15} collapsible>
              <Pane title="الطرفية" hint="جاهز على المنفذ 3000" />
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
