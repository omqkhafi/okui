import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// With no `collapsedSize` the panel folds to nothing, and its content leaves the tab order and the
// accessibility tree. Enter on the handle brings it back to the size it had.
export default function ResizableCollapsibleFullExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize={30} minSize={20} collapsible>
          <Pane title="الملفات" hint="page.tsx" />
        </ResizablePanel>
        <ResizableHandle aria-label="تغيير حجم الملفات" />
        <ResizablePanel minSize={30}>
          <Pane title="المحرر" hint="حُفظ الآن" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
