import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

const TAGS = ["واحد", "اثنان", "ثلاثة"];

export default function TagInputLooksExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Field>
        <FieldLabel>محدد</FieldLabel>
        <TagInput variant="outline" defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>ناعم</FieldLabel>
        <TagInput variant="soft" defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>بلا إطار</FieldLabel>
        <TagInput variant="bare" defaultValue={TAGS} fullWidth />
      </Field>
      <Field>
        <FieldLabel>محدد مع حلقة التركيز</FieldLabel>
        <TagInput focusRing defaultValue={TAGS} fullWidth />
      </Field>
    </div>
  );
}
