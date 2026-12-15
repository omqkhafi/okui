"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

const PROMPTS = [
  "لخّص هذا الملف",
  "جد الخطأ في آخر إيداع لي",
  "اشرح كيف تعمل الذاكرة المؤقتة",
  "اكتب اختبارات للمحلّل",
  "اقترح اسمًا أفضل لهذه الدالة",
  "راجع طلب الدمج",
];

// نص الزر هو الرسالة. و`onSelect` يستلمه؛ وإرساله عليك.
export default function SuggestionsOverviewExample() {
  const [text, setText] = useState("");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>تحت صندوق الكتابة</CardTitle>
        <CardDescription>
          اضغط اقتراحًا ليوضع في الصندوق. يتمرّر الصف جانبيًا، مع تلاشٍ حيث يستمر.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-3">
        <Suggestions onSelect={setText}>
          {PROMPTS.map((prompt) => (
            <Suggestion key={prompt} suggestion={prompt} />
          ))}
        </Suggestions>
        <Input
          aria-label="اسأل أي شيء"
          placeholder="اسأل أي شيء"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </CardContent>
    </Card>
  );
}
