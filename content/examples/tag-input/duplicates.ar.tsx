import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

export default function TagInputDuplicatesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>مرفوض (الافتراضي)</FieldLabel>
        <TagInput defaultValue={["أحمر", "أخضر"]} placeholder="جرّب «أحمر»" fullWidth />
      </Field>
      <Field>
        <FieldLabel>مسموح</FieldLabel>
        <TagInput
          allowDuplicates
          defaultValue={["أحمر", "أخضر"]}
          placeholder="جرّب «أحمر»"
          fullWidth
        />
      </Field>
    </div>
  );
}
