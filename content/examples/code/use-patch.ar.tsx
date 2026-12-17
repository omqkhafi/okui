import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const PATCH = `--- a/save.ts
+++ b/save.ts
@@ -1,5 +1,5 @@
 function save(draft: Draft) {
   const data = serialize(draft);
-  await api.put("/drafts", data);
+  await api.post("/drafts", data);
   notify("تم الحفظ");
 }`;

export default function CodeUsePatchExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>التغيير نفسه تعديلًا (patch)</CardTitle>
        <CardDescription>
          علامتا الزائد والناقص نصّ هنا، فالمنسوخ تعديل يمكن تطبيقه. والزر الثاني ينسخ الأسطر الجديدة
          وحدها.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code variant="bare" code={PATCH} filename="save.patch" language="diff" copyAdded />
      </CardContent>
    </Card>
  );
}
