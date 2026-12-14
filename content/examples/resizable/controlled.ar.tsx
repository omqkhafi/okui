"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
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

const format = (layout: number[]) => layout.map(Math.round).join(" / ");

// `layout` with `onLayoutChange` controls the group: one percentage per panel, adding up to 100.
// Every change carries a reason, and `details.cancel()` keeps the layout as it was.
export default function ResizableControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [layout, setLayout] = React.useState([30, 70]);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setLayout([50, 50])}>
          تقسيم بالتساوي
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setLayout([30, 70])}>
          إعادة
        </Button>
      </div>
      <div className="h-40 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <Resizable
          layout={layout}
          onLayoutChange={(next, details) => {
            setLayout(next);
            outcome({ layout: format(next), reason: details.reason }); // @outcome
          }}
        >
          <ResizablePanel minSize={20}>
            <Pane title="الملفات" hint={format(layout).split(" / ")[0] + "%"} />
          </ResizablePanel>
          <ResizableHandle aria-label="تغيير حجم الملفات" />
          <ResizablePanel minSize={20}>
            <Pane title="المحرر" hint={format(layout).split(" / ")[1] + "%"} />
          </ResizablePanel>
        </Resizable>
      </div>
    </div>
  );
}
