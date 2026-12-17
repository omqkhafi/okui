"use client";

import * as React from "react";

import { DiffReview, type DiffDecisions, type DiffFile } from "@/components/okui/diff-review";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const FILES: DiffFile[] = [
  {
    path: "src/lib/format.ts",
    hunks: [
      {
        id: "format-1",
        title: "export function price",
        oldStart: 3,
        newStart: 3,
        lines: [
          { type: "context", text: "export function price(value: number) {" },
          { type: "remove", text: "  return value.toFixed(2);" },
          {
            type: "add",
            text: "  return new Intl.NumberFormat('en', { style: 'currency', currency: 'USD' }).format(value);",
          },
          { type: "context", text: "}" },
        ],
      },
    ],
  },
];

export default function DiffReviewControlledExample() {
  const [decisions, setDecisions] = React.useState<DiffDecisions>({ "format-1": "keep" });
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>قرارات تتحكم بها</CardTitle>
        <CardDescription>
          مرّر الملفات بنفسك واحتفظ بالقرارات في حالتك. هنا بدأ التغيير الأول محسومًا بالإبقاء.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DiffReview
          variant="bare"
          files={FILES}
          decisions={decisions}
          onDecisionsChange={setDecisions}
        />
      </CardContent>
    </Card>
  );
}
