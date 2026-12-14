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
        Open the palette from code
      </Button>
      <CommandDialog dialogController={palette} title="Quick actions" shortcut="mod+shift+j">
        <CommandInput />
        <CommandEmpty />
        <CommandList>
          <CommandItem value="new-file">New file</CommandItem>
          <CommandItem value="new-folder">New folder</CommandItem>
          <CommandItem value="open-recent">Open recent</CommandItem>
        </CommandList>
      </CommandDialog>
    </>
  );
}
