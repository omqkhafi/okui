import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger, type ListData } from "@/components/okui/select";

const plans: ListData = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
  { type: "separator" },
  {
    type: "group",
    label: "Contact sales",
    items: [
      { value: "enterprise", label: "Enterprise" },
      { value: "education", label: "Education", disabled: true },
    ],
  },
];

export default function SelectDataExample() {
  return (
    <Field>
      <FieldLabel>Plan</FieldLabel>
      <Select items={plans} defaultValue="pro">
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
