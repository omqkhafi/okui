"use client";

import { AnimatePresence, LazyMotion, domAnimation, useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMorph } from "@/hooks/okui/use-morph";
import { CloseIcon } from "@/lib/okui/icons/close";
import { SearchIcon } from "@/lib/okui/icons/search";
import { faceMotion, partMotion } from "@/lib/okui/morph";

// An icon becomes a field. The frame is a full pill the whole way, so only its width changes; the
// field's parts arrive a beat after the frame (`partMotion`), the icon button is out of reach while
// it leaves, and the focus lands in the field and comes back to the icon on Escape.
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
      className="col-start-1 row-start-1 inline-flex w-max items-center justify-self-start whitespace-nowrap"
      {...faceMotion({ reduced: false })}
    >
      <m.span className="inline-flex items-center" {...partMotion({ reduced: false })}>
        {children}
      </m.span>
    </m.div>
  );
}

export default function MorphSearchExample() {
  const [open, setOpen] = useState(false);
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
      <m.div
        className="relative grid overflow-hidden rounded-full border border-border-strong"
        initial={false}
        animate={{ width: size.width ?? "auto" }}
        transition={transition}
      >
        <AnimatePresence initial={false}>
          <Face key={open ? "field" : "icon"} measure={measure}>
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
      <span role="status" className="sr-only">
        {open ? "Search open" : ""}
      </span>
    </LazyMotion>
  );
}
