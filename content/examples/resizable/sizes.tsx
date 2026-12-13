import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// Sizes are numbers (percent) or strings with %, px or rem. A bound in pixels holds as the group
// resizes: this one stays between 160 and 320 pixels wide whatever the width of the group.
export default function ResizableSizesExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize="200px" minSize="160px" maxSize="320px">
          <Pane title="Docs" hint="Getting started, Components" />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize navigation" />
        <ResizablePanel minSize={30}>
          <Pane title="Getting started" hint="Install the packages" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
