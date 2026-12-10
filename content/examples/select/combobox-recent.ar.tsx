import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const countries = [
  { value: "ar", label: "الأرجنتين" },
  { value: "au", label: "أستراليا" },
  { value: "br", label: "البرازيل" },
  { value: "ca", label: "كندا" },
  { value: "cl", label: "تشيلي" },
  { value: "fr", label: "فرنسا" },
  { value: "de", label: "ألمانيا" },
  { value: "in", label: "الهند" },
  { value: "jp", label: "اليابان" },
  { value: "mx", label: "المكسيك" },
  { value: "no", label: "النرويج" },
  { value: "es", label: "إسبانيا" },
  { value: "se", label: "السويد" },
];
const recent = [countries[5]!, countries[8]!, countries[12]!];

// `emptyItems` shows suggestions while the text is empty, and `items` is the whole collection.
export default function SelectComboboxRecentExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الدولة</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        combobox
        items={countries}
        emptyItems={recent}
        placeholder="ابحث أو اختر من الأخيرة"
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
    </Field>
  );
}
