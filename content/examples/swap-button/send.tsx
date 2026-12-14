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
    "Are we still on for Sunday?",
    "Send me the place when you can.",
  ]);
  const [draft, setDraft] = useState("Yes, see you at noon.");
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
      <ScrollArea label="Chat" controller={scroll} stickToEnd className="h-40">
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
          aria-label="Message"
          placeholder="Write a message"
          value={draft}
          onValueChange={setDraft}
        />
        <SwapButton
          states={[
            { value: "send", label: "Send", icon: SendIcon },
            {
              value: "sent",
              label: "Sent",
              tone: "success",
              loadingText: "Sending",
              holdFor: 2000,
            },
          ]}
          errorText="Write a message first"
          onAction={(next) => (next.value === "sent" ? send() : undefined)}
        />
      </div>
    </div>
  );
}
