import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Plan, type PlanStep } from "@/components/okui/plan";

const STEPS: PlanStep[] = [
  {
    id: "d0",
    title: "تحديث الاعتماديات",
    status: "done",
    details: "رُفعت ثلاث حزم إلى آخر إصدار تصحيحي.",
  },
  {
    id: "d1",
    title: "تشغيل مجموعة الاختبارات",
    status: "running",
    details: "يجري تشغيل 214 اختبارًا، وانتهت 3 ملفات.",
  },
  {
    id: "d2",
    title: "النشر على بيئة التجربة",
    status: "error",
    details: "أُوقف النشر: فشل فحص السلامة.",
  },
  { id: "d3", title: "الإعلان عن الإصدار", status: "pending" },
];

// خطوة فيها `details` تُفتح وهي تعمل. و`status: "error"` يُبقي الخطة مفتوحة ويقولها بكلمات لقارئ الشاشة.
export default function PlanDetailsExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>التفاصيل والفشل</CardTitle>
        <CardDescription>
          يمكن أن تُفتح خطوة على مزيد عنها. والخطوة الفاشلة تُبقي الخطة مفتوحة.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan steps={STEPS} />
      </CardContent>
    </Card>
  );
}
