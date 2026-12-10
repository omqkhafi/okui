import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const regions = [
  {
    label: "الأمريكتان",
    items: [
      { value: "br", label: "البرازيل" },
      { value: "ca", label: "كندا" },
      { value: "mx", label: "المكسيك" },
    ],
  },
  {
    label: "أوروبا",
    items: [
      { value: "fr", label: "فرنسا" },
      { value: "de", label: "ألمانيا" },
      { value: "es", label: "إسبانيا" },
    ],
  },
  {
    label: "آسيا والمحيط الهادئ",
    items: [
      { value: "au", label: "أستراليا" },
      { value: "jp", label: "اليابان" },
      { value: "sg", label: "سنغافورة" },
    ],
  },
];

export default function SelectSearchExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>الدولة</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="اختر دولة"
      >
        <SelectTrigger />
        <SelectContent search="ابحث عن دولة">
          {regions.map((group) => (
            <SelectGroup key={group.label}>
              <SelectGroupLabel>{group.label}</SelectGroupLabel>
              {group.items.map((item) => (
                <SelectItem key={item.value} value={item.value} label={item.label}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
