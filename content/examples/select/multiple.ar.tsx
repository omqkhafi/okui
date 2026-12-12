import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const languages = [
  { value: "en", label: "الإنجليزية" },
  { value: "fr", label: "الفرنسية" },
  { value: "de", label: "الألمانية" },
  { value: "ja", label: "اليابانية" },
  { value: "es", label: "الإسبانية" },
];

export default function SelectMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>اللغات</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        multiple
        clearable
        defaultValue={["en", "ja"]}
        placeholder="اختر لغات"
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
