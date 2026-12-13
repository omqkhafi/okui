import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `withHandle` puts a grip on the line, so it is plain that it can be dragged. The line alone is
// enough where space is tight, and its press area is the same.
export default function ResizableHandleExample() {
  return (
    <div className="h-72 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize={35} minSize={20}>
          <Pane title="القنوات" hint="عام, التصميم, الإصدارات" />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="تغيير حجم الملفات" />
        <ResizablePanel defaultSize={65} minSize={30}>
          <Resizable orientation="vertical">
            <ResizablePanel defaultSize={50} minSize={25}>
              <Pane title="عام" hint="ملاحظات الإصدار جاهزة." />
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="تغيير حجم المحرر" />
            <ResizablePanel defaultSize={50} minSize={25}>
              <Pane title="المحادثة" hint="هولس غرانت" />
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
