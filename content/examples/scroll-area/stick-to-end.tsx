"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { ScrollArea } from "@/components/okui/scroll-area";

const replies = [
  "Sounds good, I will take a look.",
  "Can you share the link?",
  "Merged. Thanks for the quick review.",
  "Deploying to staging now.",
];

// `stickToEnd` starts at the bottom and keeps new content in view until the user scrolls up;
// scrolling back to the bottom follows again. `scrollToEndButton` brings it back from anywhere in
// between. A chat is a log: `role="log"` makes a screen reader read what arrives.
export default function ScrollAreaStickToEndExample() {
  const [messages, setMessages] = useState(() =>
    Array.from({ length: 12 }, (_, index) => `Message ${index + 1}`),
  );
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <ScrollArea
        stickToEnd
        scrollToEndButton
        label="Chat"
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
        Add a message
      </Button>
    </div>
  );
}
