"use client";

import { useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleReaction,
  BubbleReactions,
  type BubbleAppearance,
} from "@/components/okui/bubble";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";
import { Segmented } from "@/components/okui/segmented";

export default function BubbleVariantsExample() {
  const [appearance, setAppearance] = useState<BubbleAppearance>("soft");

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-3">
        <Bubble variant="default">
          <BubbleContent>تعبئة أساسية (`default`)، تُستخدم عادةً للمرسل الحالي.</BubbleContent>
        </Bubble>
        <Bubble variant="secondary">
          <BubbleContent>تعبئة محايدة (`secondary`) للرسائل الواردة.</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>تعبئة هادئة (`muted`) للملاحظات المساندة.</BubbleContent>
        </Bubble>
        <Bubble variant="tinted">
          <BubbleContent>صبغة أساسية خفيفة (`tinted`) تتبع لون السمة.</BubbleContent>
        </Bubble>
        <Bubble variant="info" appearance={appearance}>
          <BubbleContent>النشر في قائمة الانتظار (`info`).</BubbleContent>
        </Bubble>
        <Bubble variant="success" appearance={appearance}>
          <BubbleContent>اجتازت جميع الاختبارات الـ 142 بنجاح (`success`).</BubbleContent>
        </Bubble>
        <Bubble variant="warning" appearance={appearance}>
          <BubbleContent>بلغ استهلاك الواجهة 85% (`warning`).</BubbleContent>
        </Bubble>
        <Bubble variant="destructive" appearance={appearance}>
          <BubbleContent>فشل البناء برمز خروج 1 (`destructive`).</BubbleContent>
          <BubbleReactions>
            <BubbleReaction label="نار">🔥</BubbleReaction>
          </BubbleReactions>
        </Bubble>
        <Bubble variant="ghost">
          <BubbleContent>
            <Markdown size="sm">
              {
                "يزيل **`ghost`** الإطار وحدّ العرض لتمتد ردود النموذج والقوائم و`الكود` على كامل السطر."
              }
            </Markdown>
          </BubbleContent>
        </Bubble>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span className="text-xs text-muted-foreground">مظهر نغمات الحالة</span>
        <Segmented
          size="sm"
          aria-label="مظهر نغمات الحالة"
          value={appearance}
          onValueChange={(value) => setAppearance(value as BubbleAppearance)}
          options={[
            { value: "soft", label: "ناعم" },
            { value: "solid", label: "مصمت" },
          ]}
        />
      </CardFooter>
    </Card>
  );
}
