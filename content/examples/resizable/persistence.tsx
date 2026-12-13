import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `autoSaveId` keeps the layout in localStorage when an interaction completes and restores it when
// the group attaches in the browser. Give the panels an `id` so the saved layout survives changes
// elsewhere on the page. The server renders each `defaultSize`.
export default function ResizablePersistenceExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable autoSaveId="okui-docs-persistence">
        <ResizablePanel id="docs-sidebar" defaultSize={30} minSize={20}>
          <Pane title="Outline" hint="Introduction" />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize outline" />
        <ResizablePanel id="docs-content" minSize={30}>
          <Pane title="Introduction" hint="Last edited today" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
