import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "es", label: "Spanish" },
];

export default function SelectMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Languages</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        multiple
        clearable
        defaultValue={["en", "ja"]}
        placeholder="Select languages"
      >
        <SelectTrigger />
        <SelectContent>
          {languages.map((language) => (
            <SelectItem key={language.value} value={language.value}>
              {language.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
