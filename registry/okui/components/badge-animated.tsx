// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  useIsPresent,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { DURATION, EASE_OUT, SPRING_SWAP } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// How long the announcement stays in its region before it is cleared.
const ANNOUNCEMENT_MS = 1000;

// How far the content rolls, and how soft it gets on the way out.
const ROLL = 6;
const BLUR = "blur(2px)";

const ITEM =
  "col-start-1 row-start-1 inline-flex w-max items-center justify-self-start gap-(--ok-badge-gap) whitespace-nowrap";

const QUERY = "(prefers-reduced-motion: reduce)";

// The server cannot know the preference, so the first client render agrees with the server's
// markup and the real value arrives right after: React re-renders instead of reporting a mismatch.
function useReduced() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

function Item({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  // The content that is leaving is still in the page until its exit ends. It is not read again,
  // and under reduced motion it is gone at once: the swap happens in place.
  const present = useIsPresent();
  const roll = reduced ? 0 : ROLL;
  const blur = reduced ? "blur(0px)" : BLUR;
  const fade = (seconds: number) => ({ duration: reduced ? 0 : seconds, ease: EASE_OUT });
  return (
    <m.span
      aria-hidden={present ? undefined : true}
      className={cn(ITEM, !present && reduced && "hidden")}
      initial={{ opacity: 0, y: roll, filter: blur }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -roll, filter: blur, transition: fade(DURATION.swapOut) }}
      transition={fade(DURATION.swapIn)}
    >
      {children}
    </m.span>
  );
}

/**
 * The content of an animated Badge. `id` is the badge's content key: when it changes the old content
 * rolls out and the new rolls in, the width follows on a spring, and a polite live region says the
 * new content once. The announcement belongs to the key, not to the nodes the animation adds or
 * keeps, so a status that returns before its exit ends is still said. Under reduced motion the
 * content is swapped in place and the width is set at once; it is still announced.
 */
export default function BadgeAnimated({
  contentKey: id,
  children,
}: {
  contentKey: React.Key;
  children: React.ReactNode;
}) {
  const reduced = useReduced();
  const [width, setWidth] = React.useState<number>();
  const [announcement, setAnnouncement] = React.useState("");
  const content = React.useRef<HTMLElement>(null);
  const first = React.useRef(true);

  // The item that is showing now. A status that comes back before its exit ends is the same node
  // again, which gets no new ref call, so it is found here, by what is not marked as leaving.
  const shown = () =>
    content.current?.querySelector<HTMLElement>(":scope > :not([aria-hidden='true'])") ?? null;

  // The width follows the natural width of the content now shown. The first reading is the width it
  // already has, so nothing moves on the first render.
  React.useLayoutEffect(() => {
    const node = shown();
    if (!node) return;
    const read = () => setWidth(node.getBoundingClientRect().width);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [id]);

  // Says the content that is now shown, once per change of key, and not on the first render. The
  // text is cleared a moment later, so the region does not repeat the badge when it is read.
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setAnnouncement(shown()?.textContent?.trim() ?? "");
    const clear = setTimeout(() => setAnnouncement(""), ANNOUNCEMENT_MS);
    return () => clearTimeout(clear);
  }, [id]);

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <m.span
          ref={content}
          data-slot="badge-content"
          className="-my-1 grid overflow-hidden py-1"
          initial={false}
          animate={{ width: width ?? "auto" }}
          transition={reduced ? { duration: 0 } : SPRING_SWAP}
        >
          <AnimatePresence initial={false}>
            <Item key={id} reduced={reduced}>
              {children}
            </Item>
          </AnimatePresence>
        </m.span>
        <span
          data-slot="badge-announcement"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </span>
      </MotionConfig>
    </LazyMotion>
  );
}
