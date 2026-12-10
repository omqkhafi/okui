import { Field, FieldLabel, FieldDescription } from "@/components/okui/field";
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

export default function SelectComboboxAutoHighlightExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Country</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        combobox
        items={countries}
        autoHighlight
        placeholder="Search countries"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
      <FieldDescription>
        Type "sw" and press Enter. The first match is already highlighted.
      </FieldDescription>
    </Field>
  );
}
