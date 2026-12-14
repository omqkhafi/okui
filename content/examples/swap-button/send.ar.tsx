"use client";

import { useRef, useState } from "react";

import { Input } from "@/components/okui/input";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { SwapButton } from "@/components/okui/swap-button";
import { SendIcon } from "@/lib/okui/icons/send";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Sent stays for two seconds, and the button is ready to send again.
export default function SwapButtonSendExample() {
  const [scroll] = useState(createScrollAreaController);
  const [messages, setMessages] = useState([
    "هل ما زلنا على موعد الأحد؟",
    "أرسل لي المكان متى استطعت.",
  ]);
  const [draft, setDraft] = useState("نعم، نلتقي ظهرًا.");
  const sent = useRef(messages.length);

  const send = async () => {
    const text = draft.trim();
    await wait(1200);
    if (!text) throw new Error("Empty message");
    sent.current += 1;
    setMessages((all) => [...all, text]);
    setDraft("");
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <ScrollArea label="المحادثة" controller={scroll} stickToEnd className="h-40">
        <ul aria-live="polite" className="flex flex-col items-start gap-2 text-sm">
          {messages.map((message, n) => (
            <li
              key={n}
              className="rounded-(--ok-radius-surface) bg-muted px-3 py-2 transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0"
            >
              {message}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <div className="flex gap-2">
        <Input
          fullWidth
          aria-label="الرسالة"
          placeholder="اكتب رسالة"
          value={draft}
          onValueChange={setDraft}
        />
        <SwapButton
          states={[
            { value: "send", label: "إرسال", icon: SendIcon },
            {
              value: "sent",
              label: "أُرسلت",
              tone: "success",
              loadingText: "يُرسل",
              holdFor: 2000,
            },
          ]}
          errorText="اكتب رسالة أولًا"
          onAction={(next) => (next.value === "sent" ? send() : undefined)}
        />
      </div>
    </div>
  );
}
