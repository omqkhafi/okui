import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOutlet,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const messages = [
  { from: "Inès", text: "The proofs are back from the printer." },
  { from: "Kofi", text: "Lunch on Thursday?" },
  { from: "Wren", text: "Pushed the fix for the release build." },
];

// A `DrawerOutlet` makes the element around the page follow the sheet's progress: by default it
// scales back and takes the theme's surface corners, and goes back as the sheet closes. `keyframes`
// change what it does, from collapsed to fully expanded.
export default function DrawerOutletExample() {
  return (
    <Drawer>
      <DrawerOutlet className="w-full max-w-sm rounded-(--ok-radius-surface) border border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-medium">Inbox</span>
          <DrawerTrigger render={<Button size="sm" />}>Compose</DrawerTrigger>
        </div>
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0 text-sm">
          {messages.map((message) => (
            <li key={message.from} className="flex flex-col gap-0.5 py-2">
              <span className="font-medium">{message.from}</span>
              <span className="text-muted-foreground">{message.text}</span>
            </li>
          ))}
        </ul>
      </DrawerOutlet>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>New message</DrawerTitle>
          <DrawerDescription>Write a quick note to the team.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-3">
          <Field>
            <FieldLabel>To</FieldLabel>
            <Input fullWidth defaultValue="Design team" />
          </Field>
          <Field>
            <FieldLabel>Message</FieldLabel>
            <Textarea fullWidth placeholder="What is new?" />
          </Field>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Send</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
