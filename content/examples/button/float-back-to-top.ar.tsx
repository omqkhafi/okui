"use client";

import { ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { useRef, useState } from "react";

import { FloatButton } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatBackToTopExample() {
  const scroller = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div
        ref={scroller}
        className="h-full overflow-auto p-4"
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 80)}
      >
        <div className="flex flex-col gap-4">
          {Array.from({ length: 24 }, (_, index) => (
            <p key={index} className="text-sm text-muted-foreground">
              فقرة {index + 1}
            </p>
          ))}
        </div>
      </div>
      <FloatButton
        anchor="container"
        variant="outline"
        visible={scrolled}
        aria-label="العودة إلى الأعلى"
        onClick={() => scroller.current?.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <Icon icon={ArrowUp01Icon} />
      </FloatButton>
    </div>
  );
}
