import { Button } from "@/components/okui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

const terms = [
  "These terms govern your use of the service. By creating an account you agree to them and to the privacy policy that explains how we handle your data.",
  "You are responsible for the content you upload and for keeping your password safe. Tell us right away if you think someone else has used your account.",
  "We may change the service, and these terms, as the product grows. When a change affects you, we will email you at least 30 days before it takes effect.",
  "You can stop using the service at any time. We keep your data for 30 days after you close your account so you can export it, and then delete it.",
  "The service is provided as it is. To the extent the law allows, we are not liable for indirect damages, lost profits or lost data.",
  "If you have questions about these terms, write to us. We read every message and reply within two working days.",
];

// The panel is at most as tall as the screen. A DialogBody between the header and the footer scrolls when the content does not fit, so the title and the buttons stay in view. `initialFocus="content"` starts reading at the top.
export default function DialogScrollExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Terms of service</DialogTrigger>
      <DialogContent initialFocus="content">
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
          <DialogDescription>Please read before you continue.</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-3 text-sm">
          {terms.map((term) => (
            <p key={term}>{term}</p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Decline</DialogClose>
          <DialogClose render={<Button />} value="accepted">
            Accept
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
