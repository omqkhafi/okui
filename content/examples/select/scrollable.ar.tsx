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

const zones = [
  {
    label: "أمريكا الشمالية",
    items: [
      { value: "est", label: "توقيت شرق أمريكا" },
      { value: "cst", label: "توقيت وسط أمريكا" },
      { value: "mst", label: "توقيت جبال أمريكا" },
      { value: "pst", label: "توقيت المحيط الهادئ" },
    ],
  },
  {
    label: "أوروبا وأفريقيا",
    items: [
      { value: "gmt", label: "توقيت غرينتش" },
      { value: "cet", label: "توقيت وسط أوروبا" },
      { value: "eet", label: "توقيت شرق أوروبا" },
      { value: "eat", label: "توقيت شرق أفريقيا" },
    ],
  },
  {
    label: "آسيا",
    items: [
      { value: "ast", label: "توقيت الجزيرة العربية" },
      { value: "ist", label: "توقيت الهند" },
      { value: "cst-china", label: "توقيت الصين" },
      { value: "jst", label: "توقيت اليابان" },
    ],
  },
];

export default function SelectScrollableExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المنطقة الزمنية</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        placeholder="اختر منطقة زمنية"
      >
        <SelectTrigger />
        <SelectContent scrollArrows className="max-h-64">
          {zones.map((group) => (
            <SelectGroup key={group.label}>
              <SelectGroupLabel>{group.label}</SelectGroupLabel>
              {group.items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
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
