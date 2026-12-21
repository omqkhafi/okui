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
import { faceMotion } from "@/lib/okui/morph";

// One flat surface changes width to hold the active face, growing slower than it shrinks. The
// outgoing face is marked `inert` and clears first while focus moves into the confirmation bar.
function Face({
  measure,
  reduced,
  children,
}: {
  measure: (node: HTMLElement | null) => void;
  reduced: boolean;
  children: React.ReactNode;
}) {
  const present = useIsPresent();
  return (
    <m.div
      ref={measure}
      inert={!present}
      className="col-start-1 row-start-1 inline-flex w-max items-center gap-1 justify-self-start whitespace-nowrap p-0.5"
      {...faceMotion({ reduced })}
    >
      {children}
    </m.div>
  );
}

export default function MorphConfirmExample() {
  const [asking, setAsking] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const { measure, size, transition } = useMorph();
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    (asking ? cancel : trigger).current?.focus();
  }, [asking]);
  return (
    <LazyMotion features={domAnimation}>
      <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
        <span className="text-sm font-medium text-foreground">Q4 launch draft</span>
        <m.div
          className="relative grid overflow-hidden rounded-(--ok-radius-control) bg-secondary"
          initial={false}
          animate={{ width: size.width ?? "auto" }}
          transition={transition}
        >
          <AnimatePresence initial={false}>
            <Face key={asking ? "ask" : "rest"} measure={measure} reduced={reduced}>
              {asking ? (
                <>
                  <span className="px-2 text-sm">Delete draft?</span>
                  <Button ref={cancel} variant="ghost" size="sm" onClick={() => setAsking(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => setAsking(false)}>
                    Delete
                  </Button>
                </>
              ) : (
                <Button ref={trigger} variant="ghost" size="sm" onClick={() => setAsking(true)}>
                  Delete draft
                </Button>
              )}
            </Face>
          </AnimatePresence>
        </m.div>
      </div>
      <span role="status" className="sr-only">
        {asking ? "Asking for confirmation" : ""}
      </span>
    </LazyMotion>
  );
}
