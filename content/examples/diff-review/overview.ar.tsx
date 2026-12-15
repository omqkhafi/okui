"use client";

import * as React from "react";

import { DiffReview, type DiffReviewResult } from "@/components/okui/diff-review";
import { Marker } from "@/components/okui/marker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const PATCH = `--- a/src/auth/session.ts
+++ b/src/auth/session.ts
@@ -8,7 +8,9 @@ export async function refresh(token: string) {
   const claims = await verify(token);
-  if (claims.exp < Date.now()) {
-    throw new Error("expired");
-  }
+  if (claims.exp * 1000 < Date.now()) {
+    return reissue(claims.sub);
+  }
+  audit("refresh", claims.sub);
   return claims;
 }
@@ -30,4 +32,4 @@ export function revoke(id: string) {
-  sessions.delete(id);
+  sessions.delete(id) && audit("revoke", id);
 }
--- a/package.json
+++ b/package.json
@@ -12,6 +12,7 @@
     "test": "bun test",
+    "audit": "bun run scripts/audit.ts",
     "build": "next build"
   }
`;

export default function DiffReviewOverviewExample() {
  const [result, setResult] = React.useState<DiffReviewResult>();
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>مراجعة تعديلات الوكيل</CardTitle>
        <CardDescription>
          اضغط Y لإبقاء تغيير وN لرفضه وJ وK للتنقل. يسلّمك التطبيق ما أُبقي فقط.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <DiffReview patch={PATCH} onApply={setResult} />
        <Marker variant="soft">
          {result
            ? `طُبّق: ${result.kept.map((entry) => entry.hunk.id).join(", ")}`
            : "لم يُطبَّق شيء بعد."}
        </Marker>
      </CardContent>
    </Card>
  );
}
