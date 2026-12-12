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

export default function SelectComboboxMaxExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Country</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        combobox
        items={countries}
        multiple
        maxSelected={3}
        defaultValue={["fr", "jp"]}
        placeholder="Search countries"
        fullWidth
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
      <FieldDescription>
        Choose up to three. The rest become unavailable until you remove one.
      </FieldDescription>
    </Field>
  );
}
