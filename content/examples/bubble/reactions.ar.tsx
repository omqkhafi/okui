"use client";

import { useState } from "react";

import { Bubble, BubbleContent, BubbleReaction, BubbleReactions } from "@/components/okui/bubble";
import { Card, CardContent } from "@/components/okui/card";

export default function BubbleReactionsExample() {
  const [counts, setCounts] = useState({ up: 3, wow: 1, party: 2 });
  const [mine, setMine] = useState({ up: true, wow: false, party: false });
  const [confirmed, setConfirmed] = useState(false);

  function toggle(key: keyof typeof counts) {
    const next = !mine[key];
    setMine((prev) => ({ ...prev, [key]: next }));
    setCounts((prev) => ({ ...prev, [key]: prev[key] + (next ? 1 : -1) }));
  }

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-5">
        <Bubble variant="default" align="end">
          <BubbleContent>لا أحتاج لاختبارات، أعرف أن الكود يعمل.</BubbleContent>
          <BubbleReactions side="bottom" align="end">
            <BubbleReaction
              label="إعجاب"
              count={counts.up}
              pressed={mine.up}
              onPressedChange={() => toggle("up")}
            >
              👍
            </BubbleReaction>
            <BubbleReaction
              label="دهشة"
              count={counts.wow}
              pressed={mine.wow}
              onPressedChange={() => toggle("wow")}
            >
              😮
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>

        <Bubble variant="secondary" align="start">
          <BubbleContent>
            نجحت الاختبارات الـ 142 من أول تشغيل. هنا التفاعل مثبّت على الحافة العلوية.
          </BubbleContent>
          <BubbleReactions side="top" align="start">
            <BubbleReaction
              label="احتفال"
              count={counts.party}
              pressed={mine.party}
              onPressedChange={() => toggle("party")}
            >
              🎉
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>

        <Bubble variant={confirmed ? "success" : "tinted"} align="start">
          <BubbleContent>
            {confirmed ? "نُفّذ الأمر بنجاح: تمت مزامنة 4 عناصر." : "هل تريد مزامنة السجل الآن؟"}
          </BubbleContent>
          <BubbleReactions side="bottom" align="end">
            <BubbleReaction
              label={confirmed ? "إعادة الضبط" : "نعم، نفّذه"}
              pressed={confirmed}
              onPressedChange={setConfirmed}
            >
              {confirmed ? "إعادة" : "نعم، نفّذه"}
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>
      </CardContent>
    </Card>
  );
}
