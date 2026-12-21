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
import { Icon } from "@/components/okui/icon";
import { useMorph } from "@/hooks/okui/use-morph";
import { CloseIcon } from "@/lib/okui/icons/close";
import { SearchIcon } from "@/lib/okui/icons/search";
import { faceMotion, partMotion } from "@/lib/okui/morph";

// An icon pill expands into a search field on a flat fill. Only width changes while the frame stays
// a pill; parts arrive a beat after the frame (`partMotion`), and Escape returns focus to the icon.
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
      className="col-start-1 row-start-1 inline-flex w-max items-center justify-self-start whitespace-nowrap"
      {...faceMotion({ reduced })}
    >
      <m.span className="inline-flex items-center" {...partMotion({ reduced })}>
        {children}
      </m.span>
    </m.div>
  );
}

export default function MorphSearchExample() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion() ?? false;
  const { measure, size, transition } = useMorph();
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    (open ? field : trigger).current?.focus();
  }, [open]);
  return (
    <LazyMotion features={domAnimation}>
      <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
        <span className="text-sm font-medium text-foreground">Library</span>
        <m.div
          className="relative grid overflow-hidden rounded-full bg-secondary"
          initial={false}
          animate={{ width: size.width ?? "auto" }}
          transition={transition}
        >
          <AnimatePresence initial={false}>
            <Face key={open ? "field" : "icon"} measure={measure} reduced={reduced}>
              {open ? (
                <>
                  <Icon icon={SearchIcon} className="ms-3 size-4 shrink-0 text-muted-foreground" />
                  <input
                    ref={field}
                    aria-label="Search"
                    placeholder="Search the library"
                    className="h-8 w-44 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setOpen(false);
                    }}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close search"
                    onClick={() => setOpen(false)}
                  >
                    <Icon icon={CloseIcon} />
                  </Button>
                </>
              ) : (
                <Button
                  ref={trigger}
                  variant="ghost"
                  size="icon"
                  aria-label="Search"
                  onClick={() => setOpen(true)}
                >
                  <Icon icon={SearchIcon} />
                </Button>
              )}
            </Face>
          </AnimatePresence>
        </m.div>
      </div>
      <span role="status" className="sr-only">
        {open ? "Search open" : ""}
      </span>
    </LazyMotion>
  );
}
