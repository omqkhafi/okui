"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { ModelPicker, type ModelOption } from "@/components/okui/model-picker";

const MODELS: ModelOption[] = [
  {
    id: "atlas-large",
    name: "أطلس الكبير",
    provider: "أطلس",
    description: "الأقدر، للمسائل الصعبة",
    badges: ["رؤية", "1M"],
  },
  {
    id: "atlas-fast",
    name: "أطلس السريع",
    provider: "أطلس",
    description: "إجابات سريعة",
    badges: ["200K"],
  },
  {
    id: "borealis-2",
    name: "بوريالس 2",
    provider: "بوريالس",
    description: "متوازن للعمل اليومي",
    badges: ["رؤية"],
  },
  {
    id: "borealis-mini",
    name: "بوريالس الصغير",
    provider: "بوريالس",
    description: "صغير ورخيص",
    badges: ["128K"],
  },
  {
    id: "cirrus-1",
    name: "سيروس 1",
    provider: "سيروس",
    description: "غير متاح في هذه الباقة",
    disabled: true,
  },
];

// يستلم `onValueChange` المعرّف والنموذج. والاختيار يُغلق اللوحة؛ وحفظه عليك.
export default function ModelPickerOverviewExample() {
  const [model, setModel] = useState("atlas-fast");
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>اختر النموذج</CardTitle>
        <CardDescription>ابحث واختر نموذجًا من مجموعته وحدّد مقدار تفكيره.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">تتحدث الآن مع</span>
        <ModelPicker
          models={MODELS}
          value={model}
          onValueChange={setModel}
          efforts={["minimal", "low", "medium", "high"]}
          defaultEffort="medium"
          align="end"
        />
      </CardContent>
    </Card>
  );
}
