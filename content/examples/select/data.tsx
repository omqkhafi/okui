import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger, type ListData } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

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
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Plan</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={plans}
        defaultValue="pro"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
