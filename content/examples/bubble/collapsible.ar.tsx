"use client";

import { useEffect, useRef, useState } from "react";

import { Bubble, BubbleContent, BubbleMeta, BubbleTyping } from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

const SUMMARY =
  "وجدت مراجعة إمكانية الوصول حالتَي تركيز خافتتَين في الوضع الداكن داخل الحوارات والقوائم.";
const DETAILS =
  "بات المساران يستعملان CONTROL_FOCUS بحلقة تباينها 3:1 وتتسع إلى 2 بكسل مع التباين العالي، ويعود التركيز إلى الزر السابق عند ضغط Escape.";

export default function BubbleCollapsibleExample() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [replyShown, setReplyShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function simulateReply() {
    clearTimeout(timer.current);
    setReplyShown(false);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setReplyShown(true);
    }, 1200);
  }

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="default" align="end">
          <BubbleContent>لخّص نتائج مراجعة إمكانية الوصول.</BubbleContent>
        </Bubble>

        <Bubble variant="secondary" align="start" shape="tail">
          <BubbleContent>
            <Collapsible open={open} onOpenChange={setOpen}>
              <p>{SUMMARY}</p>
              <CollapsiblePanel>
                <p className="pt-2">{DETAILS}</p>
              </CollapsiblePanel>
              <CollapsibleTrigger
                indicator={false}
                className="mt-1 h-auto min-h-0 px-0 py-0 text-xs font-medium text-primary hover:underline"
              >
                {open ? "عرض أقل" : "عرض المزيد"}
              </CollapsibleTrigger>
            </Collapsible>
            <BubbleMeta time="11:20" />
          </BubbleContent>
        </Bubble>

        {typing ? (
          <Bubble variant="secondary" align="start">
            <BubbleTyping sender="نادية" />
          </Bubble>
        ) : replyShown ? (
          <Bubble variant="secondary" align="start" shape="tail">
            <BubbleContent>
              تم التحقق في الوضعين الفاتح والداكن — جاهز للدمج.
              <BubbleMeta time="11:21" />
            </BubbleContent>
          </Bubble>
        ) : null}
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {typing ? "نادية تكتب الآن…" : "وسّع الملاحظة أو جرّب مؤشر الكتابة المباشر."}
        </span>
        <Button variant="ghost" size="sm" disabled={typing} onClick={simulateReply}>
          {replyShown ? "إعادة المحاكاة" : "محاكاة الكتابة"}
        </Button>
      </CardFooter>
    </Card>
  );
}
