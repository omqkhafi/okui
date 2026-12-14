"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";

const tags = Array.from({ length: 50 }, (_, index) => `الإصدار ${50 - index}`);

// A controller, from `createScrollAreaController()`, scrolls the area from anywhere and reads where
// it is. `smooth` eases there, and is instant under reduced motion.
export default function ScrollAreaControllerExample() {
  const [controller] = useState(createScrollAreaController);
  const [edge, setEdge] = useState("في البداية");
  return (
    <div className="flex w-56 max-w-full flex-col gap-3">
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => controller.scrollToStart({ behavior: "smooth" })}
        >
          إلى الأعلى
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => controller.scrollToEnd({ behavior: "instant" })}
        >
          إلى النهاية
        </Button>
      </div>
      <ScrollArea
        controller={controller}
        label="الوسوم"
        bordered
        className="h-64"
        onScroll={() =>
          setEdge(
            controller.isAtEnd()
              ? "في النهاية"
              : controller.isAtStart()
                ? "في البداية"
                : "في المنتصف",
          )
        }
      >
        <ul className="p-4">
          {tags.map((tag) => (
            <li key={tag} className="border-b border-border py-2 text-sm last:border-b-0">
              {tag}
            </li>
          ))}
        </ul>
      </ScrollArea>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {edge}
      </p>
    </div>
  );
}
