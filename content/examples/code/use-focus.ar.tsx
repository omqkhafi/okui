import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("غير موجود");
  }
  return response.json();
}`;

export default function CodeUseFocusExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>أين يرمي الخطأ</CardTitle>
        <CardDescription>
          الأسطر من 3 إلى 5 فقط في التركيز. مرّر المؤشر فوق الكود أو انتقل إليه بـ Tab فيعود الباقي.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code code={CODE} filename="load.ts" language="ts" lineNumbers focusLines={["3-5"]} />
      </CardContent>
    </Card>
  );
}
