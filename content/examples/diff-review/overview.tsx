"use client";

import { DiffReview } from "@/components/okui/diff-review";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { useOutcome } from "@/docs/outcome"; // @outcome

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
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Review an agent's edits</CardTitle>
        <CardDescription>
          Press Y to keep a change, N to reject it, J and K to move. Apply hands you only what was
          kept.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <DiffReview
          variant="bare"
          patch={PATCH}
          onApply={(r) => outcome({ kept: r.kept.length, rejected: r.rejected.length })} // @outcome
        />
      </CardContent>
    </Card>
  );
}
