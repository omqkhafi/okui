import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";

const TAGS = ["react", "vue", "svelte", "solid", "qwik", "astro", "lit"];

export default function TagInputCollapseExample() {
  return (
    <Field>
      <FieldLabel>Stack</FieldLabel>
      <TagInput maxVisible={3} clearable defaultValue={TAGS} />
      <FieldDescription>
        Three show while the field rests. Focus it to see all seven.
      </FieldDescription>
    </Field>
  );
}
