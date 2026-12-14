import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

const modes = [
  { modal: false, label: "غير نمطي", note: "يمكن لـ Tab الخروج، وخروج التركيز يغلقه." },
  {
    modal: "trap-focus",
    label: "حبس التركيز",
    note: "يبقى Tab في الداخل. تبقى الصفحة قابلة للتمرير والنقر.",
  },
  {
    modal: true,
    label: "نمطي",
    note: "يبقى Tab في الداخل. تصبح الصفحة غير قابلة للتفاعل ولا تتمرر.",
  },
] as const;

// `modal` decides how the popover shares the page: false leaves it usable and closes when focus
// leaves, "trap-focus" keeps Tab inside, and true also makes the page inert and locks scrolling.
export default function PopoverModalExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {modes.map((mode) => (
        <Popover key={String(mode.modal)} modal={mode.modal}>
          <PopoverTrigger render={<Button variant="secondary" />}>{mode.label}</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>{mode.label}</PopoverTitle>
              <PopoverDescription>{mode.note}</PopoverDescription>
            </PopoverHeader>
            <Field>
              <FieldLabel>تعليق</FieldLabel>
              <Textarea fullWidth defaultValue="يبدو جيدًا بالنسبة لي." />
            </Field>
            <PopoverFooter>
              <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
              <PopoverClose render={<Button size="sm" />}>تعليق</PopoverClose>
            </PopoverFooter>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
