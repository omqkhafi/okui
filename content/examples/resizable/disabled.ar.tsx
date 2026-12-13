"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/okui/resizable";

function Pane({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex h-full flex-col gap-1 p-4">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      {hint ? <p className="m-0 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// `disabled` on a handle fixes it where it is; on the group it fixes every handle. A disabled
// handle leaves the tab order, and the panels beside it keep their sizes.
export default function ResizableDisabledExample() {
  const [locked, setLocked] = React.useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Label>
        <Switch checked={locked} onCheckedChange={setLocked} />
        قفل التخطيط
      </Label>
      <div className="h-40 w-full max-w-xl overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <Resizable disabled={locked}>
          <ResizablePanel minSize={15}>
            <Pane title="المثبّتة" hint="ملاحظتان" />
          </ResizablePanel>
          <ResizableHandle disabled withHandle aria-label="تغيير حجم المثبّتة" />
          <ResizablePanel minSize={15}>
            <Pane title="الوارد" hint="3 رسائل غير مقروءة" />
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="تغيير حجم الوارد" />
          <ResizablePanel minSize={15}>
            <Pane title="الرسالة" hint="من فريق التصميم" />
          </ResizablePanel>
        </Resizable>
      </div>
    </div>
  );
}
