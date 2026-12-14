"use client";

import { useRef } from "react";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { ScrollArea } from "@/components/okui/scroll-area";
import { useFloatScroll } from "@/hooks/okui/use-float-scroll";
import { ChevronUpIcon } from "@/lib/okui/icons/chevron-up";

// useFloatScroll answers whether the element has scrolled past 80px, so the button shows only then.
export default function ButtonFloatBackToTopExample() {
  const scroller = useRef<HTMLDivElement>(null);
  const scrolled = useFloatScroll(scroller);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ScrollArea label="المقال" viewportRef={scroller} className="h-full">
        <div className="flex flex-col gap-4 p-4">
          {Array.from({ length: 24 }, (_, index) => (
            <p key={index} className="text-sm text-muted-foreground">
              فقرة {index + 1}
            </p>
          ))}
        </div>
      </ScrollArea>
      <FloatButton
        anchor="container"
        variant="secondary"
        visible={scrolled}
        aria-label="العودة إلى الأعلى"
        onClick={() => scroller.current?.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <Icon icon={ChevronUpIcon} />
      </FloatButton>
    </div>
  );
}
