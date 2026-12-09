import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "es", label: "Spanish" },
];

export default function SelectMultipleExample() {
  return (
    <Field>
      <FieldLabel>Languages</FieldLabel>
      <Select multiple clearable defaultValue={["en", "ja"]} placeholder="Select languages">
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
