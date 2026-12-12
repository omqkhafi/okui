import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const cities = ["Riyadh", "Jeddah", "Dammam", "Mecca", "Medina", "Tabuk"];

// With `items` on the root, the content renders the matching rows itself.
export default function SelectSearchEmptyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>City</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={cities}
        placeholder="Select a city"
      >
        <SelectTrigger />
        <SelectContent search emptyLabel="No city matches." />
      </Select>
    </Field>
  );
}
