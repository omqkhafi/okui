import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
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

// يظهر المزوّدون بترتيب أول نموذج لكل منهم. والنموذج بـ `disabled` يُسرد ولا يُختار.
export default function ModelPickerSimpleExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>بلا جهد</CardTitle>
        <CardDescription>اترك `efforts` فلا يُرسم عنصر الجهد، لنماذج بلا مستويات.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-end">
        <ModelPicker models={MODELS} defaultValue="borealis-2" align="end" />
      </CardContent>
    </Card>
  );
}
