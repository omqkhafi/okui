import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  type ResizableStorage,
} from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `storage` is anything with `getItem` and `setItem`. This one keeps the layout for the life of the
// tab, in sessionStorage; a cookie works the same way, and a server can read it.
const session: ResizableStorage = {
  getItem: (key) => sessionStorage.getItem(key),
  setItem: (key, value) => sessionStorage.setItem(key, value),
};

export default function ResizableStorageExample() {
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable autoSaveId="okui-docs-storage" storage={session}>
        <ResizablePanel id="session-chats" defaultSize={35} minSize={20}>
          <Pane title="Messages" hint="Inès Moreau, Kofi Mensah" />
        </ResizablePanel>
        <ResizableHandle aria-label="Resize messages" />
        <ResizablePanel id="session-thread" minSize={20}>
          <Pane title="Thread" hint="Inès Moreau" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
