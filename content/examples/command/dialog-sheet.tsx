"use client";

import { Button } from "@/components/okui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

// `presentation="sheet"` slides the palette up from the bottom, with a handle, rows tall enough for
// a finger and a swipe down to close. `"auto"`, the default, does that on a small touch screen
// and shows a centered palette elsewhere. The search, the arrow keys and the roles are the same.
export default function CommandDialogSheetExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open as a sheet
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        presentation="sheet"
        onAction={outcome} // @outcome
      >
        <CommandInput />
        <CommandEmpty />
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>This document</CommandGroupLabel>
            <CommandItem value="share">Share</CommandItem>
            <CommandItem value="copy-link">Copy link</CommandItem>
            <CommandItem value="download">Download</CommandItem>
            <CommandItem value="print">Print</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
