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
  { modal: true, label: "حاجب", note: "يبقى Tab داخل الدرج. الصفحة معطّلة ولا تتمرّر." },
  {
    modal: "trap-focus",
    label: "حبس التركيز",
    note: "يبقى Tab داخل الدرج. الصفحة تتمرّر، والنقر عليها يغلق الدرج.",
  },
  {
    modal: false,
    label: "غير حاجب",
    note: "يمكن لـ Tab أن يخرج. تبقى الصفحة قابلة للاستخدام وغير معتمة.",
  },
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
                <FieldLabel>تعليق</FieldLabel>
                <Input fullWidth defaultValue="يبدو لي جيدًا." />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>تم</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
