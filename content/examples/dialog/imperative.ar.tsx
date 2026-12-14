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
        نشر من الكود
      </Button>
      <Dialog controller={dialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نشر هذا المقال؟</DialogTitle>
            <DialogDescription>يظهر لكل القرّاء فور نشره.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>ليس بعد</DialogClose>
            <DialogClose render={<Button />} value="published">
              نشر
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
