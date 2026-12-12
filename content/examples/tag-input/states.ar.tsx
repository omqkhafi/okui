import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

const TAGS = ["ألفا", "بيتا"];

export default function TagInputStatesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>للقراءة فقط</FieldLabel>
        <TagInput readOnly defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>معطّل</FieldLabel>
        <TagInput disabled defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>غير صالح</FieldLabel>
        <TagInput invalid defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>جارٍ التحقق</FieldLabel>
        <TagInput loading defaultValue={TAGS} fullWidth />
      </Field>
    </div>
  );
}
