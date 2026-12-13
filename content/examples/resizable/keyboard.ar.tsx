import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `step` is how far an arrow key moves the handle, in percent, and `largeStep` how far Shift with an
// arrow moves it. Home and End go as far as the panels allow.
export default function ResizableKeyboardExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable step={5} largeStep={25}>
        <ResizablePanel defaultSize={50} minSize={20}>
          <Pane title="الأصل" hint="الإصدار 1.2.0" />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="تغيير حجم الأصل" />
        <ResizablePanel defaultSize={50} minSize={20}>
          <Pane title="التعديلات" hint="الإصدار 1.3.0" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
