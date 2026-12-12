import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `label` is what typing matches; the dial code beside it is not.
const countries = [
  { value: "se", label: "Sweden", dial: "+46" },
  { value: "ch", label: "Switzerland", dial: "+41" },
  { value: "sa", label: "Saudi Arabia", dial: "+966" },
  { value: "de", label: "Germany", dial: "+49" },
  { value: "gr", label: "Greece", dial: "+30" },
  { value: "jp", label: "Japan", dial: "+81" },
];

export default function SelectTypeaheadExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Country</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="Select a country"
      >
        <SelectTrigger />
        <SelectContent>
          {countries.map((country) => (
            <SelectItem key={country.value} value={country.value} label={country.label}>
              <span className="min-w-0 flex-1 truncate">{country.label}</span>
              <span dir="ltr" className="text-muted-foreground tabular-nums">
                {country.dial}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
