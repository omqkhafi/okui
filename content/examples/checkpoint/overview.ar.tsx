"use client";

import { Checkpoint } from "@/components/okui/checkpoint";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

export default function CheckpointOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>قرار</CardTitle>
        <CardDescription>
          اضغط زرًّا أو رقمه. يطوى السؤال إلى إيصال، ويبقى التراجع عشر ثوانٍ.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Checkpoint
          title="هل تدمج الترحيل في الفرع الرئيسي؟"
          description="يتغيّر ١٢ ملفًا ويُضاف عمود جديد إلى جدول المستخدمين."
          undoSeconds={10}
          onUndo={() => {}}
          options={[
            {
              value: "merge",
              label: "ادمج الآن",
              description: "يشغّل الترحيل على قاعدة البيانات المشتركة.",
              risk: "high",
            },
            {
              value: "pr",
              label: "افتح طلب دمج",
              description: "ينتظر المراجعة قبل أن يعمل شيء.",
              risk: "low",
              recommended: true,
            },
            {
              value: "later",
              label: "ليس بعد",
              description: "يُبقي الفرع ويتوقف هنا.",
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}
