import { Field, FieldLabel } from "@/components/okui/field";
import { TagInput } from "@/components/okui/tag-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const FRAMEWORKS = ["Next.js", "Astro", "Remix", "SvelteKit", "Nuxt", "SolidStart", "Qwik"];

export default function TagInputSuggestionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Frameworks</FieldLabel>
      <TagInput
        suggestions={FRAMEWORKS}
        defaultValue={["Astro"]}
        onValueChange={outcome} // @outcome
        placeholder="Pick or type a framework"
      />
    </Field>
  );
}
