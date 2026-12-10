import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

const TAGS = ["ريأكت", "فيو", "سفيلت", "سوليد", "كويك", "أسترو", "ليت"];

export default function TagInputCollapseExample() {
  return (
    <Field>
      <FieldLabel>الحزمة</FieldLabel>
      <TagInput maxVisible={3} clearable defaultValue={TAGS} numerals="arabic" />
      <FieldDescription>يظهر ثلاثة والحقل ساكن. ركّز عليه لترى السبعة.</FieldDescription>
    </Field>
  );
}
