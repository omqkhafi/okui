import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `orientation="vertical"` stacks the panels, and the group needs a height. ArrowUp and ArrowDown
// move the handle.
export default function ResizableVerticalExample() {
  return (
    <div className="h-64 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable orientation="vertical">
        <ResizablePanel defaultSize={45} minSize={25}>
          <Pane title="Inbox" hint="3 unread messages" />
        </ResizablePanel>
        <ResizableHandle aria-label="Resize inbox" />
        <ResizablePanel defaultSize={55} minSize={25}>
          <Pane title="Quarterly report" hint="From the design team" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
