import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// Three panes of a mail app. The folders pane has a floor in pixels, so a narrow window never makes it
// unreadable, and the other two share what is left.
export default function ResizableContextMailExample() {
  return (
    <div className="h-72 w-full max-w-3xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize="180px" minSize="140px" maxSize="260px">
          <Pane title="المجلدات" hint="الوارد, المسودات, المرسلة" />
        </ResizablePanel>
        <ResizableHandle aria-label="تغيير حجم المجلدات" />
        <ResizablePanel defaultSize={40} minSize={25}>
          <Pane title="الوارد" hint="هولس غرانت, إينيس مورو, كوفي منساه" />
        </ResizablePanel>
        <ResizableHandle aria-label="تغيير حجم القائمة" />
        <ResizablePanel minSize={30}>
          <Pane title="التقرير الربعي" hint="من فريق التصميم" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
