import { Code } from "@/components/okui/code";

const CODE = `function save(draft: Draft) {
  const data = serialize(draft);
  await api.put("/drafts", data);
  await api.post("/drafts", data);
  notify("تم الحفظ");
}`;

const PATCH = `--- a/save.ts
+++ b/save.ts
@@ -1,5 +1,5 @@
 function save(draft: Draft) {
   const data = serialize(draft);
-  await api.put("/drafts", data);
+  await api.post("/drafts", data);
   notify("تم الحفظ");
 }`;

export default function CodeDiffExample() {
  return (
    <div className="flex w-lg max-w-full flex-col gap-4">
      <Code
        code={CODE}
        filename="save.ts"
        language="ts"
        lineNumbers
        diff={{ removed: [3], added: [4] }}
        copyAdded
      />
      <Code code={PATCH} filename="save.patch" language="diff" variant="soft" />
    </div>
  );
}
