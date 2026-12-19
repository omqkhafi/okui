"use client";

import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useCopy } from "@/hooks/okui/use-micro-interaction";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { swapMotion } from "@/lib/okui/micro";

// A copy button swaps the icon for a check in place (`swapMotion`) and announces the state to
// screen readers. `useCopy` manages the copied window and automatic reset.
export default function MicroCopyExample() {
  const { copied, failed, copy } = useCopy();
  const reduced = useReducedMotion() ?? false;
  return (
    <LazyMotion features={domAnimation}>
      <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
        <code dir="ltr" className="rounded-(--ok-radius-control) bg-muted px-2.5 py-1.5 text-xs">
          var(--ok-dur-flash)
        </code>
        <Button variant="secondary" size="sm" onClick={() => copy("var(--ok-dur-flash)")}>
          <span className="relative grid size-4 place-items-center" aria-hidden="true">
            <AnimatePresence initial={false} mode="popLayout">
              <m.span
                key={copied ? "done" : "copy"}
                className="col-start-1 row-start-1 inline-flex"
                {...swapMotion({ reduced })}
              >
                <Icon icon={copied ? CheckIcon : CopyIcon} />
              </m.span>
            </AnimatePresence>
          </span>
          {failed ? "Could not copy" : copied ? "Copied" : "Copy token"}
        </Button>
      </div>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </LazyMotion>
  );
}
