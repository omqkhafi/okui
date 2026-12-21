"use client";

import { useState } from "react";

import { Bubble, BubbleContent, BubbleGroup } from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";

const SUGGESTIONS = [
  {
    prompt: "نسيت كلمة المرور",
    reply: "أرسلنا رابط إعادة التعيين إلى بريدك الموثّق.",
  },
  {
    prompt: "مساعدة في الاشتراك",
    reply: "مساحتك على الباقة الاحترافية، وتتجدّد في الأول من الشهر القادم.",
  },
  {
    prompt: "التحدّث إلى موظف",
    reply: "جارٍ تحويلك للدعم — متوسط الانتظار أقل من دقيقتين.",
  },
] as const;

export default function BubbleInteractiveExample() {
  const [picked, setPicked] = useState<(typeof SUGGESTIONS)[number] | null>(null);

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="secondary" align="start" shape="tail">
          <BubbleContent>كيف يمكنني مساعدتك اليوم؟</BubbleContent>
        </Bubble>

        {picked ? (
          <>
            <Bubble variant="default" align="end" shape="tail">
              <BubbleContent>{picked.prompt}</BubbleContent>
            </Bubble>
            <Bubble variant="secondary" align="start" shape="tail">
              <BubbleContent>{picked.reply}</BubbleContent>
            </Bubble>
          </>
        ) : (
          <BubbleGroup align="end" compact={false}>
            {SUGGESTIONS.map((item) => (
              <Bubble key={item.prompt} variant="muted" align="end">
                <BubbleContent render={<button type="button" onClick={() => setPicked(item)} />}>
                  {item.prompt}
                </BubbleContent>
              </Bubble>
            ))}
          </BubbleGroup>
        )}
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span role="status" className="text-xs text-muted-foreground">
          {picked ? `الاختيار: ${picked.prompt}` : "اختر إحدى فقاعات الرد السريع."}
        </span>
        {picked ? (
          <Button variant="ghost" size="sm" onClick={() => setPicked(null)}>
            من البداية
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}
