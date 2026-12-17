import { ModelPicker, type ModelOption } from "@/components/okui/model-picker";

const MODELS: ModelOption[] = [
  {
    id: "atlas-large",
    name: "أطلس الكبير",
    provider: "أطلس",
    description: "الأقدر، للمسائل الصعبة",
    badges: ["رؤية", "1M"],
  },
  {
    id: "atlas-fast",
    name: "أطلس السريع",
    provider: "أطلس",
    description: "إجابات سريعة",
    badges: ["200K"],
  },
  {
    id: "borealis-2",
    name: "بوريالس 2",
    provider: "بوريالس",
    description: "متوازن للعمل اليومي",
    badges: ["رؤية"],
  },
  {
    id: "borealis-mini",
    name: "بوريالس الصغير",
    provider: "بوريالس",
    description: "صغير ورخيص",
    badges: ["128K"],
  },
  {
    id: "cirrus-1",
    name: "سيروس 1",
    provider: "سيروس",
    description: "غير متاح في هذه الباقة",
    disabled: true,
  },
];

// `size` حجم تحكم، 28px افتراضيًا. وتتبعه صفوف القائمة.
export default function ModelPickerSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ModelPicker key={size} models={MODELS} defaultValue="atlas-fast" size={size} />
      ))}
    </div>
  );
}
