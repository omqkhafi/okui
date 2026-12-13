import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `defaultLayout` sets every panel's size at once, in order, and adds up to 100.
export default function ResizableDefaultLayoutExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable defaultLayout={[25, 35, 40]}>
        <ResizablePanel minSize={15}>
          <Pane title="Mail" hint="Inbox, Drafts, Sent" />
        </ResizablePanel>
        <ResizableHandle aria-label="Resize folders" />
        <ResizablePanel minSize={15}>
          <Pane title="Inbox" hint="Hollis Grant, Inès Moreau, Kofi Mensah" />
        </ResizablePanel>
        <ResizableHandle aria-label="Resize list" />
        <ResizablePanel minSize={15}>
          <Pane title="Quarterly report" hint="From the design team" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
