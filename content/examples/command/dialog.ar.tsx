"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/okui/command";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome
import { useShortcutHint } from "@ui-sdk/react/shortcuts";
import * as React from "react";

// A command palette: a Command in a Dialog. `shortcut="mod+j"` opens it from anywhere on the page
// and closes it again, and a command that runs closes it. `CommandDialog` has no trigger, so the
// button is yours; it is a bottom sheet on a small touch screen.
export default function CommandDialogExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  const hint = useShortcutHint("mod+j");
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Icon icon={Search01Icon} />
        بحث
        <kbd className="ms-2 text-xs text-muted-foreground" dir="ltr">
          {hint.text}
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        shortcut="mod+j"
        onAction={outcome} // @outcome
      >
        <CommandInput />
        <CommandEmpty />
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>الانتقال إلى</CommandGroupLabel>
            <CommandItem value="home">الرئيسية</CommandItem>
            <CommandItem value="inbox" shortcut="mod+i">
              صندوق الوارد
              <CommandShortcut />
            </CommandItem>
            <CommandItem value="projects">المشاريع</CommandItem>
          </CommandGroup>
          <CommandGroup>
            <CommandGroupLabel>إجراءات</CommandGroupLabel>
            <CommandItem value="new-file">ملف جديد</CommandItem>
            <CommandItem value="new-folder">مجلد جديد</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
