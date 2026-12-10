import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `label` is what typing matches; the dial code beside it is not.
const countries = [
  { value: "se", label: "السويد", dial: "+46" },
  { value: "ch", label: "سويسرا", dial: "+41" },
  { value: "sa", label: "السعودية", dial: "+966" },
  { value: "de", label: "ألمانيا", dial: "+49" },
  { value: "gr", label: "اليونان", dial: "+30" },
  { value: "jp", label: "اليابان", dial: "+81" },
];

export default function SelectTypeaheadExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الدولة</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="اختر دولة"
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
