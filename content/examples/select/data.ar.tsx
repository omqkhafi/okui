import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger, type ListData } from "@/components/okui/select";

const plans: ListData = [
  { value: "free", label: "مجانية" },
  { value: "pro", label: "احترافية" },
  { value: "team", label: "فريق" },
  { type: "separator" },
  {
    type: "group",
    label: "تواصل مع المبيعات",
    items: [
      { value: "enterprise", label: "مؤسسات" },
      { value: "education", label: "تعليم", disabled: true },
    ],
  },
];

export default function SelectDataExample() {
  return (
    <Field>
      <FieldLabel>الخطة</FieldLabel>
      <Select items={plans} defaultValue="pro">
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
