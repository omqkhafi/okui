import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";

const PATCH = `--- a/save.ts
+++ b/save.ts
@@ -1,5 +1,5 @@
 function save(draft: Draft) {
   const data = serialize(draft);
-  await api.put("/drafts", data);
+  await api.post("/drafts", data);
   notify("Saved");
 }`;

export default function CodeUsePatchExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>The same change as a patch</CardTitle>
        <CardDescription>
          The plus and minus signs are text here, so the copy is a patch that applies. The second
          button copies the new lines alone.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code variant="bare" code={PATCH} filename="save.patch" language="diff" copyAdded />
      </CardContent>
    </Card>
  );
}
