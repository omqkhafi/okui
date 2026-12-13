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
          <Pane title="Channels" hint="general, design, releases" />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize files" />
        <ResizablePanel defaultSize={65} minSize={30}>
          <Resizable orientation="vertical">
            <ResizablePanel defaultSize={50} minSize={25}>
              <Pane title="general" hint="The release notes are ready." />
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize editor" />
            <ResizablePanel defaultSize={50} minSize={25}>
              <Pane title="Thread" hint="Hollis Grant" />
            </ResizablePanel>
          </Resizable>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
