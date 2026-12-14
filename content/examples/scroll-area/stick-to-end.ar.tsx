"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ScrollArea } from "@/components/okui/scroll-area";

const replies = [
  "تمام، سأطّلع عليه.",
  "هل يمكنك مشاركة الرابط؟",
  "تم الدمج. شكرًا على المراجعة السريعة.",
  "أنشر الآن على بيئة الاختبار.",
];

// `stickToEnd` starts at the bottom and keeps new content in view until the user scrolls up;
// scrolling back to the bottom follows again. `scrollToEndButton` brings it back from anywhere in
// between. A chat is a log: `role="log"` makes a screen reader read what arrives.
export default function ScrollAreaStickToEndExample() {
  const [messages, setMessages] = useState(() =>
    Array.from({ length: 12 }, (_, index) => `الرسالة ${index + 1}`),
  );
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <ScrollArea
        stickToEnd
        scrollToEndButton
        label="المحادثة"
        viewportProps={{ role: "log" }}
        bordered
        className="h-64"
      >
        <ul className="flex flex-col gap-2 p-3">
          {messages.map((message, index) => (
            <li
              key={index}
              className="w-fit max-w-[85%] rounded-(--ok-radius-surface) bg-secondary px-3 py-1.5 text-sm"
            >
              {message}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          setMessages((current) => [...current, replies[current.length % replies.length]!])
        }
      >
        إضافة رسالة
      </Button>
    </div>
  );
}
