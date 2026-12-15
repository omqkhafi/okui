"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { useOutcome } from "@/docs/outcome"; // @outcome

const tags = Array.from({ length: 50 }, (_, index) => `v1.2.0-beta.${50 - index}`);

// A controller, from `createScrollAreaController()`, scrolls the area from anywhere and reads where
// it is. `smooth` eases there, and is instant under reduced motion.
export default function ScrollAreaControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [controller] = useState(createScrollAreaController);
  return (
    <div className="flex w-56 max-w-full flex-col gap-3">
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => controller.scrollToStart({ behavior: "smooth" })}
        >
          Back to top
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => controller.scrollToEnd({ behavior: "instant" })}
        >
          Jump to end
        </Button>
      </div>
      <ScrollArea
        controller={controller}
        label="Tags"
        surface
        className="h-64"
        onScroll={() => outcome({ start: controller.isAtStart(), end: controller.isAtEnd() })} // @outcome
      >
        <ul className="p-4">
          {tags.map((tag) => (
            <li key={tag} className="py-2 text-sm">
              {tag}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  );
}
