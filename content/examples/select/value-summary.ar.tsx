import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const languages = [
  { value: "en", label: "الإنجليزية" },
  { value: "fr", label: "الفرنسية" },
  { value: "de", label: "الألمانية" },
  { value: "ja", label: "اليابانية" },
  { value: "es", label: "الإسبانية" },
];

// `maxLabels` names one choice and `getMoreLabel` writes the summary of the rest.
export default function SelectValueSummaryExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>اللغات</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        multiple
        defaultValue={["en", "fr", "ja"]}
        placeholder="اختر اللغات"
      >
        <SelectTrigger>
          <SelectValue maxLabels={1} getMoreLabel={(count) => `و${count} أخرى`} />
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
