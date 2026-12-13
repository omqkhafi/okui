"use client";

import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";
import { useOutcome } from "@/docs/outcome"; // @outcome

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `onLayoutChange` runs on every frame of a drag. `onLayoutCommit` runs once, when the interaction
// that changed the layout ends: the pointer lifts, the key comes up, or a panel folds. Save there.
export default function ResizableCommitExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="h-48 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Resizable
        onLayoutCommit={
          (layout, details) => outcome({ layout: layout.map(Math.round), reason: details.reason }) // @outcome
        }
      >
        <ResizablePanel defaultSize={40} minSize={20}>
          <Pane title="الملفات" hint="page.tsx" />
        </ResizablePanel>
        <ResizableHandle aria-label="تغيير حجم الملفات" />
        <ResizablePanel minSize={20}>
          <Pane title="المحرر" hint="حُفظ الآن" />
        </ResizablePanel>
      </Resizable>
    </div>
  );
}
