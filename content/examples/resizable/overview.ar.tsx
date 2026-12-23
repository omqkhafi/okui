import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h2 className="m-0 text-sm font-semibold">{title}</h2>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// Sizes are percentages. The panel without a `defaultSize` takes what is left, and `minSize` stops a
// drag at a width a panel can still be read at.
export default function ResizableOverviewExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize={35} minSize={20}>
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
