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
  { value: "us-east", label: "US East" },
  { value: "us-west", label: "US West" },
  { value: "europe", label: "Europe" },
  { value: "asia", label: "Asia Pacific" },
  { value: "south-america", label: "South America" },
];

export default function SelectSelectAllExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Regions</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        multiple
        defaultValue={["us-east", "europe", "asia"]}
        placeholder="Select regions"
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
