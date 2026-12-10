import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/okui/select";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "es", label: "Spanish" },
];

// `maxLabels` names one choice and `getMoreLabel` writes the summary of the rest.
export default function SelectValueSummaryExample() {
  return (
    <Field>
      <FieldLabel>Languages</FieldLabel>
      <Select multiple defaultValue={["en", "fr", "ja"]} placeholder="Select languages">
        <SelectTrigger>
          <SelectValue maxLabels={1} getMoreLabel={(count) => `and ${count} more`} />
        </SelectTrigger>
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
