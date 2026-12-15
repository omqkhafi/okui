"use client";

import { useEffect, useRef, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

const PROMPTS = [
  "لخّص هذا الملف",
  "جد الخطأ في آخر إيداع لي",
  "اشرح كيف تعمل الذاكرة المؤقتة",
  "اكتب اختبارات للمحلّل",
  "اقترح اسمًا أفضل لهذه الدالة",
  "راجع طلب الدمج",
];

// المجموعة مطفأة ما دام `disabled` صحيحًا.
export default function SuggestionsDisabledExample() {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function pick() {
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), 2000);
  }
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>وهو يجيب</CardTitle>
        <CardDescription>يطفئ `disabled` المجموعة كلها، مثل حين يُكتب ردّ.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Suggestions disabled={busy} onSelect={pick}>
          {PROMPTS.map((prompt) => (
            <Suggestion key={prompt} suggestion={prompt} />
          ))}
        </Suggestions>
        <p className="h-5 text-sm text-muted-foreground" aria-live="polite">
          {busy ? "يجيب…" : ""}
        </p>
      </CardContent>
    </Card>
  );
}
