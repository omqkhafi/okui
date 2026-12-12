import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSelectAll,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const regions = [
  { value: "us-east", label: "شرق أمريكا" },
  { value: "us-west", label: "غرب أمريكا" },
  { value: "europe", label: "أوروبا" },
  { value: "asia", label: "آسيا والمحيط الهادئ" },
  { value: "south-america", label: "أمريكا الجنوبية" },
];

export default function SelectSelectAllExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المناطق</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        multiple
        defaultValue={["us-east", "europe", "asia"]}
        placeholder="اختر مناطق"
      >
        <SelectTrigger>
          <SelectValue maxLabels={1} />
        </SelectTrigger>
        <SelectContent>
          <SelectSelectAll />
          <SelectSeparator />
          {regions.map((region) => (
            <SelectItem key={region.value} value={region.value}>
              {region.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
