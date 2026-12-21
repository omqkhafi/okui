"use client";

import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { useMorph } from "@/hooks/okui/use-morph";
import { faceMotion, partMotion } from "@/lib/okui/morph";

// A flat pill grows into a raised detail panel: width, height, radius and surface elevation change
// together on one spring via `axis: "both"`. No borders are drawn in either state.
function Face({
  measure,
  reduced,
  className,
  children,
}: {
  measure: (node: HTMLElement | null) => void;
  reduced: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const present = useIsPresent();
  return (
    <m.div
      ref={measure}
      inert={!present}
      className={`col-start-1 row-start-1 w-max self-start justify-self-start whitespace-nowrap ${className}`}
      {...faceMotion({ reduced })}
    >
      {children}
    </m.div>
  );
}

export default function MorphPanelExample() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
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
        className={`relative grid overflow-hidden transition-[border-radius,background-color,box-shadow] duration-(--ok-dur-morph) ease-(--ok-ease-out) ${
          open
            ? "rounded-(--ok-radius-surface-lg) bg-popover text-popover-foreground shadow-lg"
            : "rounded-(--ok-radius-control) bg-secondary text-secondary-foreground"
        }`}
        initial={false}
        animate={{ width: size.width ?? "auto", height: size.height ?? "auto" }}
        transition={transition}
      >
        <AnimatePresence initial={false}>
          <Face
            key={open ? "panel" : "pill"}
            measure={measure}
            reduced={reduced}
            className={open ? "flex w-64 flex-col gap-2 p-4" : "inline-flex items-center p-0.5"}
          >
            {open ? (
              <>
                <m.span {...partMotion({ reduced })} className="text-sm font-medium">
                  Order 1042
                </m.span>
                <m.span
                  {...partMotion({ reduced, index: 1 })}
                  className="block text-wrap text-sm text-muted-foreground"
                >
                  Packed on Tuesday and out for delivery. It arrives tomorrow.
                </m.span>
                <m.span {...partMotion({ reduced, index: 2 })} className="flex pt-1">
                  <Button ref={close} variant="secondary" size="sm" onClick={() => setOpen(false)}>
                    Close
                  </Button>
                </m.span>
              </>
            ) : (
              <Button ref={trigger} variant="ghost" size="sm" onClick={() => setOpen(true)}>
                Order details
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
