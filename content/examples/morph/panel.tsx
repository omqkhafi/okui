"use client";

import { AnimatePresence, LazyMotion, domAnimation, useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { useMorph } from "@/hooks/okui/use-morph";
import { faceMotion, partMotion } from "@/lib/okui/morph";

// A pill grows into a panel: width, height and corners change together on one spring. `axis:
// "both"` measures the height too, so the panel is known before it moves and nothing jumps when it
// arrives. The corners are a CSS transition on the same duration token.
function Face({
  measure,
  className,
  children,
}: {
  measure: (node: HTMLElement | null) => void;
  className: string;
  children: React.ReactNode;
}) {
  const present = useIsPresent();
  return (
    <m.div
      ref={measure}
      inert={!present}
      className={`col-start-1 row-start-1 w-max self-start justify-self-start whitespace-nowrap ${className}`}
      {...faceMotion({ reduced: false })}
    >
      {children}
    </m.div>
  );
}

export default function MorphPanelExample() {
  const [open, setOpen] = useState(false);
  const { measure, size, transition } = useMorph({ axis: "both" });
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    (open ? close : trigger).current?.focus();
  }, [open]);
  return (
    <LazyMotion features={domAnimation}>
      <m.div
        className={`relative grid overflow-hidden border border-border-strong bg-background transition-[border-radius,background-color] duration-(--ok-dur-morph) ease-(--ok-ease-out) ${
          open
            ? "rounded-(--ok-radius-surface-lg) bg-card shadow-md"
            : "rounded-(--ok-radius-control)"
        }`}
        initial={false}
        animate={{ width: size.width ?? "auto", height: size.height ?? "auto" }}
        transition={transition}
      >
        <AnimatePresence initial={false}>
          <Face
            key={open ? "panel" : "pill"}
            measure={measure}
            className={open ? "flex w-64 flex-col gap-2 p-4" : "inline-flex items-center p-0.5"}
          >
            {open ? (
              <>
                <m.span {...partMotion({ reduced: false })} className="text-sm font-medium">
                  Order 1042
                </m.span>
                <m.span
                  {...partMotion({ reduced: false, index: 1 })}
                  className="block text-wrap text-sm text-muted-foreground"
                >
                  Packed on Tuesday and out for delivery. It arrives tomorrow.
                </m.span>
                <m.span {...partMotion({ reduced: false, index: 2 })} className="flex">
                  <Button ref={close} variant="secondary" size="sm" onClick={() => setOpen(false)}>
                    Close
                  </Button>
                </m.span>
              </>
            ) : (
              <Button ref={trigger} variant="ghost" size="sm" onClick={() => setOpen(true)}>
                Details
              </Button>
            )}
          </Face>
        </AnimatePresence>
      </m.div>
      <span role="status" className="sr-only">
        {open ? "Details open" : ""}
      </span>
    </LazyMotion>
  );
}
