import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

// A panel's `children` can be a function of its state: its `size` in percent and whether it is
// `collapsed`. Reading the size renders the panel on every frame of a drag.
export default function ResizableRenderExample() {
  return (
    <div className="h-40 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable>
        <ResizablePanel defaultSize={35} minSize={20} collapsible>
          {(state) => (
            <div className="flex h-full flex-col gap-1 p-4">
              <h3 className="m-0 text-sm font-semibold">الملفات</h3>
              <p className="m-0 text-muted-foreground tabular-nums">
                {state.collapsed ? "مطويّة" : `${Math.round(state.size)}%`}
              </p>
            </div>
          )}
        </ResizablePanel>
        <ResizableHandle aria-label="تغيير حجم الملفات" />
        <ResizablePanel minSize={30}>
          {(state) => (
            <div className="flex h-full flex-col gap-1 p-4">
              <h3 className="m-0 text-sm font-semibold">المحرر</h3>
              <p className="m-0 text-muted-foreground tabular-nums">{`${Math.round(state.size)}%`}</p>
            </div>
          )}
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
