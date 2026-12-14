"use client";

import { AnimatePresence, LazyMotion, domAnimation } from "motion/react";
import * as m from "motion/react-m";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useCopy } from "@/hooks/okui/use-micro-interaction";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { swapMotion } from "@/lib/okui/micro";

// A copy button is two things: the icon is swapped for a check in place (`swapMotion`, the same
// swap a Button uses for loading and done), and the word is spoken, since the icon alone says
// nothing to a screen reader. `useCopy` says when to show them and when to put them back.
export default function MicroCopyExample() {
  const { copied, failed, copy } = useCopy();
  return (
    <LazyMotion features={domAnimation}>
      <Button variant="secondary" onClick={() => copy("var(--ok-dur-flash)")}>
        <span className="relative grid size-4 place-items-center" aria-hidden="true">
          <AnimatePresence initial={false} mode="popLayout">
            <m.span
              key={copied ? "done" : "copy"}
              className="col-start-1 row-start-1 inline-flex"
              {...swapMotion({ reduced: false })}
            >
              <Icon icon={copied ? CheckIcon : CopyIcon} />
            </m.span>
          </AnimatePresence>
        </span>
        {failed ? "تعذّر النسخ" : copied ? "تم النسخ" : "انسخ الرمز"}
      </Button>
      <span role="status" className="sr-only">
        {copied ? "تم النسخ" : ""}
      </span>
    </LazyMotion>
  );
}
