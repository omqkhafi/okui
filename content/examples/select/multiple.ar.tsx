import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

const languages = [
  { value: "en", label: "الإنجليزية" },
  { value: "fr", label: "الفرنسية" },
  { value: "de", label: "الألمانية" },
  { value: "ja", label: "اليابانية" },
  { value: "es", label: "الإسبانية" },
];

export default function SelectMultipleExample() {
  return (
    <Field>
      <FieldLabel>اللغات</FieldLabel>
      <Select multiple clearable defaultValue={["en", "ja"]} placeholder="اختر لغات">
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
