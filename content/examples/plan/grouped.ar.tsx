import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Plan, type PlanStep } from "@/components/okui/plan";

const STEPS: PlanStep[] = [
  { id: "g0", title: "قراءة اختبارات تسجيل الدخول", status: "done" },
  { id: "g1", title: "معرفة سبب رفض الرمز", status: "done" },
  { id: "g2", title: "تعديل فحص انتهاء الصلاحية", status: "running" },
  { id: "g3", title: "تشغيل مجموعة الاختبارات", status: "pending" },
  { id: "g4", title: "فتح طلب دمج", status: "pending" },
];

// الخطوات نفسها، مجمّعة.
export default function PlanGroupedExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>للتنفيذ والمكتمل</CardTitle>
        <CardDescription>
          يقسم `grouped` الخطوات، والتي يُعمل عليها بين ما بقي للتنفيذ.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan grouped steps={STEPS} />
      </CardContent>
    </Card>
  );
}
