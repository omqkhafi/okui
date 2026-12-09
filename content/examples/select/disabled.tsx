import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectDisabledExample() {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel>Billing country</FieldLabel>
        <Select disabled defaultValue="sa">
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">Saudi Arabia</SelectItem>
            <SelectItem value="se">Sweden</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Shipping from</FieldLabel>
        <Select readOnly defaultValue="sa">
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="sa">Saudi Arabia</SelectItem>
            <SelectItem value="se">Sweden</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field>
        <FieldLabel>Shipping to</FieldLabel>
        <Select placeholder="Select a country">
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
