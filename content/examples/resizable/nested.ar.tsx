import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// A group inside a panel splits it the other way: the files beside an editor, and a terminal under it.
export default function ResizableNestedExample() {
  return (
    <div className="h-72 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize={30} minSize={20}>
          <Pane title="الملفات" hint="page.tsx, layout.tsx, globals.css" />
        </ResizablePanel>
        <ResizableHandle aria-label="تغيير حجم الملفات" />
        <ResizablePanel defaultSize={70} minSize={40}>
          <Resizable orientation="vertical">
            <ResizablePanel defaultSize={60} minSize={30}>
              <Pane title="page.tsx" hint="حُفظ الآن" />
            </ResizablePanel>
            <ResizableHandle aria-label="تغيير حجم المحرر" />
            <ResizablePanel defaultSize={40} minSize={20}>
              <Pane title="الطرفية" hint="جاهز على المنفذ 3000" />
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
