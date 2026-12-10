import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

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
const recent = [countries[5]!, countries[8]!, countries[12]!];

// `emptyItems` shows suggestions while the text is empty, and `items` is the whole collection.
export default function SelectComboboxRecentExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Country</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        combobox
        items={countries}
        emptyItems={recent}
        placeholder="Search or pick a recent one"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
