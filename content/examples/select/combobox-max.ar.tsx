import { Field, FieldLabel, FieldDescription } from "@/components/okui/field";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";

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

export default function SelectComboboxMaxExample() {
  return (
    <Field>
      <FieldLabel>الدولة</FieldLabel>
      <Select
        combobox
        items={countries}
        multiple
        maxSelected={3}
        defaultValue={["fr", "jp"]}
        placeholder="ابحث عن دولة"
        fullWidth
      >
        <SelectTrigger />
        <SelectContent />
      </Select>
      <FieldDescription>اختر حتى ثلاث دول. وتتعطل البقية حتى تزيل واحدة.</FieldDescription>
    </Field>
  );
}
