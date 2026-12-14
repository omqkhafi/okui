import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const modes = [
  { modal: true, label: "Modal", note: "Tab stays inside. The page is inert and does not scroll." },
  {
    modal: "trap-focus",
    label: "Trap focus",
    note: "Tab stays inside. The page still scrolls, and a click on it closes the drawer.",
  },
  { modal: false, label: "Non-modal", note: "Tab can leave. The page stays usable and undimmed." },
] as const;

// `modal` decides how the drawer shares the page. `true` (the default) makes the page inert and locks
// scrolling, "trap-focus" only keeps Tab inside, and `false` leaves the page alone. A non-modal drawer
// closes on a press outside only with `closeOnOutsidePress`.
export default function DrawerModalExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {modes.map((mode) => (
        <Drawer key={String(mode.modal)} modal={mode.modal} closeOnOutsidePress>
          <DrawerTrigger render={<Button variant="secondary" />}>{mode.label}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{mode.label}</DrawerTitle>
              <DrawerDescription>{mode.note}</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <Field>
                <FieldLabel>Comment</FieldLabel>
                <Input fullWidth defaultValue="Looks good to me." />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Done</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
