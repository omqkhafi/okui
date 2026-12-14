"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Textarea } from "@/components/okui/textarea";
import { createToolbarController, Toolbar, ToolbarButton } from "@/components/okui/toolbar";

// A controller moves focus to the bar from anywhere, to the control focused last, like the Alt+F10
// editors give their toolbars. Create one per bar, and pass it as `controller`.
export default function ToolbarControllerExample() {
  const [toolbar] = React.useState(createToolbarController);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Toolbar controller={toolbar} variant="outline" aria-label="تنسيق الملاحظة">
        <ToolbarButton>غامق</ToolbarButton>
        <ToolbarButton>مائل</ToolbarButton>
        <ToolbarButton>رابط</ToolbarButton>
      </Toolbar>
      <Textarea
        aria-label="الملاحظة"
        placeholder="اكتب هنا ثم اضغط Alt+F10"
        fullWidth
        rows={3}
        onKeyDown={(event) => {
          if (event.altKey && event.key === "F10") toolbar.focus();
        }}
      />
      <Button variant="secondary" onClick={() => toolbar.focus()}>
        نقل التركيز إلى الشريط
      </Button>
    </div>
  );
}
