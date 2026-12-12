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

export default function SelectComboboxCollapseExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Country</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        combobox
        items={countries}
        multiple
        collapseChips
        defaultValue={["fr", "jp", "de", "in", "es"]}
        placeholder="Search countries"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
