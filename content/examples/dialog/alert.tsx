import { Button } from "@/components/okui/button";
import {
  Dialog,
  DialogAction,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

// `alert` makes the dialog a question that must be answered. It has the `alertdialog` role, ignores a press outside and starts on the first answer, so put the safe one first. `destructive` makes the action a destructive Button, which carries `data-agent-confirm`.
export default function DialogAlertExample() {
  return (
    <Dialog alert>
      <DialogTrigger render={<Button variant="destructive" />}>Delete project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this project?</DialogTitle>
          <DialogDescription>
            This permanently deletes the project, its files and its deployment history for everyone
            on your team.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogCancel>Cancel</DialogCancel>
          <DialogAction destructive>Delete</DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
