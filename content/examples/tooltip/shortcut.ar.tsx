"use client";

import { registerShortcut } from "@ui-sdk/core/shortcuts";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/okui/tooltip";
import { SaveIcon } from "@/lib/okui/icons/save";

// The tooltip only shows the keys. Binding them is yours: `registerShortcut` here, or the shortcut
// of a component that binds keys. `mod` is Command on Apple platforms and Control elsewhere.
export default function TooltipShortcutExample() {
  const [saved, setSaved] = React.useState(false);
  React.useEffect(() => registerShortcut("mod+s", () => setSaved(true)), []);

  return (
    <div className="flex items-center gap-3">
      <Tooltip type="label" shortcut="mod+s">
        <TooltipTrigger
          render={<Button size="icon" variant="secondary" onClick={() => setSaved(true)} />}
        >
          <Icon icon={SaveIcon} />
        </TooltipTrigger>
        <TooltipContent>
          حفظ
          <TooltipShortcut />
        </TooltipContent>
      </Tooltip>
      <span className="text-sm text-muted-foreground" role="status">
        {saved ? "تم الحفظ" : ""}
      </span>
    </div>
  );
}
