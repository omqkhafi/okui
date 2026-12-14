import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  createDialogController,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/okui/dialog";

// `controller.open()` opens it from code and returns a promise that settles when it closes, with the reason and any `returnValue`. No trigger is needed.
export default function DialogImperativeExample() {
  const outcome = useOutcome(); // @outcome
  const [dialog] = React.useState(() => createDialogController<undefined, "published">());

  async function publish() {
    const { reason, returnValue } = await dialog.open();
    outcome(returnValue ?? reason); // @outcome
  }

  return (
    <>
      <Button variant="secondary" onClick={publish}>
        Publish from code
      </Button>
      <Dialog controller={dialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish this article?</DialogTitle>
            <DialogDescription>
              It goes live for every reader as soon as you publish.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Not yet</DialogClose>
            <DialogClose render={<Button />} value="published">
              Publish
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
