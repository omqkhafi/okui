"use client";

import { Button } from "@/components/okui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { createDialogController } from "@/components/okui/dialog";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

// A palette opens and closes from code with a dialog controller, with no state of your own: its
// `open()` returns a promise that settles, with the reason, once it closes. `shortcut` opens it
// from anywhere, so there is no trigger part.
export default function CommandDialogControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [palette] = React.useState(() => createDialogController());
  return (
    <>
      <Button
        variant="secondary"
        onClick={async () => {
          const result = await palette.open();
          outcome(result.reason); // @outcome
        }}
      >
        فتح لوحة الأوامر من الكود
      </Button>
      <CommandDialog dialogController={palette} title="إجراءات سريعة" shortcut="mod+shift+j">
        <CommandInput />
        <CommandEmpty />
        <CommandList>
          <CommandItem value="new-file">ملف جديد</CommandItem>
          <CommandItem value="new-folder">مجلد جديد</CommandItem>
          <CommandItem value="open-recent">فتح ملف حديث</CommandItem>
        </CommandList>
      </CommandDialog>
    </>
  );
}
