"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";
import { Icon } from "@/components/okui/icon";
import { useFloatScroll } from "@/hooks/okui/use-float-scroll";
import { ChevronUpIcon } from "@/lib/okui/icons/chevron-up";

// useFloatScroll answers whether the element has scrolled past a distance (80px by default).
export default function FloatScrollExample() {
  const scroller = useRef<HTMLDivElement>(null);
  const scrolled = useFloatScroll(scroller);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div ref={scroller} className="h-full overflow-auto p-4">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 24 }, (_, index) => (
            <p key={index} className="text-sm text-muted-foreground">
              فقرة {index + 1}
            </p>
          ))}
        </div>
      </div>
      <Float anchor="container" position="bottom-center" visible={scrolled}>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => scroller.current?.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <Icon icon={ChevronUpIcon} />
          العودة إلى الأعلى
        </Button>
      </Float>
    </div>
  );
}
