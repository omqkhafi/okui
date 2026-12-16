import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Question, type QuestionOption } from "@/components/okui/question";

const OPTIONS: QuestionOption[] = [
  { value: "next", label: "Next.js", description: "عرض من الخادم ومسارات في تطبيق واحد" },
  { value: "vite", label: "Vite", description: "بناء سريع لموقع ثابت" },
  { value: "astro", label: "Astro", description: "محتوى في الغالب وقليل من السكربت" },
];
const CHECKS: QuestionOption[] = [
  { value: "types", label: "فحص الأنواع" },
  { value: "lint", label: "فحص الأسلوب" },
  { value: "test", label: "اختبارات الوحدة" },
  { value: "build", label: "بناء الإنتاج" },
];

// يعرض `answered` تسميات القيم ثم الكلمات. ويحتفظ `skipped` بالسؤال وحده.
export default function QuestionStatesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>كيف ينتهي</CardTitle>
        <CardDescription>السؤال المُجاب والمتخطّى يبقيان سطرًا، والإجابة تحته.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Question
          variant="bare"
          title="أي إطار أستعمل؟"
          options={OPTIONS}
          state="answered"
          answer={{ values: ["vite"] }}
        />
        <Question
          variant="bare"
          title="أي فحوصات أشغّل؟"
          options={CHECKS}
          state="answered"
          answer={{ values: ["types", "test"], text: "وبناء التوثيق" }}
        />
        <Question variant="bare" title="أي إطار أستعمل؟" options={OPTIONS} state="skipped" />
      </CardContent>
    </Card>
  );
}
