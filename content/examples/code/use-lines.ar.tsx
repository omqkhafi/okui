import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const CODE = `export async function load(id: string) {
  const response = await fetch("/api/items/" + id);
  if (!response.ok) {
    throw new Error("غير موجود");
  }
  return response.json();
}`;

export default function CodeUseLinesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>مقتطف من load.ts</CardTitle>
        <CardDescription>
          يبدأ من السطر 12، والأسطر من 14 إلى 16 معلَّمة. حدّد الكود: لا تدخل الأرقام فيه.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code
          variant="bare"
          code={CODE}
          filename="load.ts"
          language="ts"
          lineNumbers
          startLine={12}
          highlightLines={[14, "15-16"]}
        />
      </CardContent>
    </Card>
  );
}
