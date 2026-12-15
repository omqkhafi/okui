"use client";

import * as React from "react";

import { Checkpoint } from "@/components/okui/checkpoint";
import { Marker } from "@/components/okui/marker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const OPTIONS = [
  { value: "squash", label: "ادمج مع الضغط", risk: "medium" as const },
  { value: "rebase", label: "ادمج بإعادة التأسيس", risk: "high" as const },
];

// يحفظ الإيصال ما اختير وخطره. ومع التحكم تعرف الصفحة القيمة أيضًا.
export default function CheckpointReceiptExample() {
  const [value, setValue] = React.useState<string | undefined>("squash");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الإيصال</CardTitle>
        <CardDescription>
          متى وُجدت قيمة يطوى السؤال إلى سطر واحد فيه خطره. والتراجع يفتحه من جديد.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Checkpoint
          title="كيف يهبط الفرع؟"
          options={OPTIONS}
          value={value}
          onValueChange={setValue}
          onUndo={() => {}}
        />
        <Marker variant="soft">{value ? `المختار: ${value}` : "ما زال مفتوحًا"}</Marker>
      </CardContent>
    </Card>
  );
}
