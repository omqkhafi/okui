import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

const countries = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "mx", label: "Mexico" },
  { value: "no", label: "Norway" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
];

export default function SelectComboboxExample() {
  return (
    <Field>
      <FieldLabel>Country</FieldLabel>
      <Select combobox items={countries} placeholder="Search countries" clearable>
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
