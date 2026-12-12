"use client";

import { AnimatePresence, LazyMotion, domAnimation, useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { useMorph } from "@/hooks/okui/use-morph";
import { faceMotion } from "@/lib/okui/morph";

// One surface changes shape, so it looks like the same thing: the width follows the face that is
// shown, on a spring that grows slower than it shrinks. The face that leaves cannot be reached
// (`inert`) and clears first; the status line says what the surface turned into, and the focus
// goes with it.
function Face({
  measure,
  children,
}: {
  measure: (node: HTMLElement | null) => void;
  children: React.ReactNode;
}) {
  const present = useIsPresent();
  return (
    <m.div
      ref={measure}
      inert={!present}
      className="col-start-1 row-start-1 inline-flex w-max items-center gap-1 justify-self-start whitespace-nowrap p-0.5"
      {...faceMotion({ reduced: false })}
    >
      {children}
    </m.div>
  );
}

export default function MorphConfirmExample() {
  const [asking, setAsking] = useState(false);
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
      <m.div
        className="relative grid overflow-hidden rounded-(--ok-radius-control) border border-border-strong"
        initial={false}
        animate={{ width: size.width ?? "auto" }}
        transition={transition}
      >
        <AnimatePresence initial={false}>
          <Face key={asking ? "ask" : "rest"} measure={measure}>
            {asking ? (
              <>
                <span className="px-2 text-sm">Delete the draft?</span>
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
      <span role="status" className="sr-only">
        {asking ? "Asking for confirmation" : ""}
      </span>
    </LazyMotion>
  );
}
