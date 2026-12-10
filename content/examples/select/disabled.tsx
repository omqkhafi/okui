import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>Billing country</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "select")} // @outcome
          disabled
          defaultValue="sa"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">Saudi Arabia</SelectItem>
            <SelectItem value="se">Sweden</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Shipping from</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "select 2")} // @outcome
          readOnly
          defaultValue="sa"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">Saudi Arabia</SelectItem>
            <SelectItem value="se">Sweden</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Shipping to</FieldLabel>
        <Select
          onValueChange={(value) => outcome(value, "select 3")} // @outcome
          placeholder="Select a country"
        >
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">Saudi Arabia</SelectItem>
            <SelectItem value="dk" disabled>
              Denmark
            </SelectItem>
            <SelectItem value="se">Sweden</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
