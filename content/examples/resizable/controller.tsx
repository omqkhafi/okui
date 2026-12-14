"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/okui/resizable";
import { useOutcome } from "@/docs/outcome"; // @outcome

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// A controller collapses, expands and resizes panels from anywhere, by id or index, and reads the
// layout. Sizes can be in pixels. Its changes report the `imperative` reason.
export default function ResizableControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [editor] = React.useState(createResizableController);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => editor.collapse("controller-sidebar")}>
          Collapse
        </Button>
        <Button variant="secondary" size="sm" onClick={() => editor.expand("controller-sidebar")}>
          Expand
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => editor.resize("controller-sidebar", "240px")}
        >
          240px
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={
            () =>
              outcome({
                layout: editor.getLayout().map(Math.round),
                collapsed: editor.isCollapsed("controller-sidebar"),
              }) // @outcome
          }
        >
          Read layout
        </Button>
      </div>
      <div className="h-40 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <Resizable controller={editor}>
          <ResizablePanel id="controller-sidebar" defaultSize={30} minSize={20} collapsible>
            <Pane title="Files" hint="page.tsx" />
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize files" />
          <ResizablePanel minSize={30}>
            <Pane title="Editor" hint="Saved just now" />
          </ResizablePanel>
        </Resizable>
      </div>
    </div>
  );
}
