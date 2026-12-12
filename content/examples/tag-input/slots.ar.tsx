import { Icon } from "@/components/okui/icon";
import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { MailIcon } from "@/lib/okui/icons/mail";

export default function TagInputSlotsExample() {
  return (
    <Field>
      <FieldLabel>المستلمون</FieldLabel>
      <TagInput
        startContent={<Icon icon={MailIcon} className="size-4" />}
        endContent={<span className="px-1 text-xs text-muted-foreground">نسخة</span>}
        placeholder="أضف عنوانًا"
      />
    </Field>
  );
}
