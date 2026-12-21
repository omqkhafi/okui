"use client";

import { useEffect, useRef, useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleMeta,
  BubbleQuote,
  type BubbleDeliveryStatus,
} from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";

const STEPS: BubbleDeliveryStatus[] = ["sending", "sent", "delivered", "read"];
const LABELS: Record<BubbleDeliveryStatus, string> = {
  sending: "جارٍ الإرسال",
  sent: "أُرسلت",
  delivered: "وصلت",
  read: "قُرئت",
  failed: "فشل الإرسال",
};

export default function BubbleQuotesAndMetaExample() {
  const [highlighted, setHighlighted] = useState(false);
  const [delivery, setDelivery] = useState<BubbleDeliveryStatus>("failed");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function focusOriginal() {
    setHighlighted(true);
    const id = setTimeout(() => setHighlighted(false), 1800);
    timers.current.push(id);
  }

  function retrySend() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    STEPS.forEach((step, index) => {
      const id = setTimeout(() => setDelivery(step), index * 550);
      timers.current.push(id);
    });
  }

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="secondary" align="start" selected={highlighted}>
          <BubbleContent>
            هل نبقي الدرج على الجوال بارتفاع 85% أم بكامل الشاشة؟
            <BubbleMeta time="09:14" />
          </BubbleContent>
        </Bubble>

        <Bubble variant="default" align="end" shape="tail">
          <BubbleContent>
            <BubbleQuote author="عمر" render={<button type="button" onClick={focusOriginal} />}>
              هل نبقي الدرج على الجوال بارتفاع 85% أم بكامل الشاشة؟
            </BubbleQuote>
            <span>نبقي 85% حتى تظل الصفحة الخلفية واضحة كسياق.</span>
            <BubbleMeta time="09:16" edited status="read" />
          </BubbleContent>
        </Bubble>

        <Bubble variant={delivery === "failed" ? "destructive" : "default"} align="end">
          <BubbleContent>
            {delivery === "failed"
              ? "جارٍ رفع فروق الرموز النهائية…"
              : "تم رفع فروق الرموز النهائية."}
          </BubbleContent>
          <BubbleMeta time="09:18" status={delivery} />
        </Bubble>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span role="status" className="text-xs text-muted-foreground">
          {delivery === "failed"
            ? "اضغط على الاقتباس لتمييز الرسالة الأصلية، أو أعد الإرسال."
            : `حالة التسليم: ${LABELS[delivery]}`}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={delivery === "failed" ? retrySend : () => setDelivery("failed")}
        >
          {delivery === "failed" ? "إعادة الإرسال" : "محاكاة فشل"}
        </Button>
      </CardFooter>
    </Card>
  );
}
