// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  Skeleton,
  SkeletonText,
  type SkeletonAnimation,
  type SkeletonSize,
} from "@/components/okui/skeleton";
import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

const MAX_COUNT = 20;

type SkeletonRegionProps = Omit<React.ComponentProps<"div">, "role"> & {
  /** Keeps the placeholder while true. When it turns false the placeholder fades into `children`. */
  loading?: boolean;
  /** What a screen reader hears while it loads. Defaults to "Loading" in the page's language. */
  label?: string;
  /** What it hears when the content arrives. Defaults to "Done" in the page's language. */
  doneLabel?: string;
  /** A placeholder of your own, built from Skeletons. Replaces the lines and the avatar. */
  fallback?: React.ReactNode;
  /** Adds a round avatar beside the lines. Ignored with `fallback`. */
  avatar?: boolean;
  /** The size of that avatar. Default `lg`, 40 px. */
  avatarSize?: SkeletonSize;
  /** How many lines of text, from 1 to 10. Default 3. Ignored with `fallback`. */
  lines?: number;
  /** How many times the placeholder repeats, for a list, from 1 to 20. Default 1. */
  count?: number;
  /** Milliseconds the placeholder stays invisible, so a quick load never flashes it. Default 0. */
  delay?: number;
  animation?: SkeletonAnimation;
  /** Seconds per cycle of the placeholder's motion. */
  speed?: number;
  /** Milliseconds each line starts after the one above it. Default 120. */
  stagger?: number;
};

/**
 * A region that loads. While `loading` it shows a placeholder (lines and an optional avatar, or
 * your own `fallback`); when it turns false the placeholder fades out, the content fades in and
 * rises a few pixels, and the height eases from the one to the other, so nothing jumps. The
 * container is `aria-busy` and holds one status element that says "Loading" and then "Done" once.
 * Under reduced motion the swap is a short fade and the height changes at once. Going back to
 * loading keeps the height of the content, so the page does not shrink.
 */
function SkeletonRegion({
  loading = true,
  label,
  doneLabel,
  fallback,
  avatar = false,
  avatarSize = "lg",
  lines = 3,
  count = 1,
  delay = 0,
  animation,
  speed,
  stagger,
  className,
  style,
  children,
  ...props
}: SkeletonRegionProps) {
  const messages = useMessages();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const sizes = React.useRef({ placeholder: 0, content: 0 });
  const previous = React.useRef(loading);
  const settle = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // True from the render where `loading` turned false until the swap has settled: the placeholder
  // is still over the content and the content is still entering.
  const [swapping, setSwapping] = React.useState(false);
  const [lastLoading, setLastLoading] = React.useState(loading);
  if (loading !== lastLoading) {
    setLastLoading(loading);
    setSwapping(!loading);
  }
  // The first "Done" is only worth saying after a "Loading" was said.
  const [announced, setAnnounced] = React.useState(loading);
  if (loading && !announced) setAnnounced(true);

  // Heights: the root's while it shows the placeholder, the content's once it has arrived.
  React.useLayoutEffect(() => {
    const element = loading ? rootRef.current : contentRef.current;
    if (!element) return;
    const key = loading ? "placeholder" : "content";
    const measure = () => {
      sizes.current[key] = element.offsetHeight;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [loading]);

  // The swap. It runs only when `loading` changes, before the browser paints.
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || previous.current === loading) return;
    previous.current = loading;
    clearTimeout(settle.current);
    root.style.blockSize = "";
    delete root.dataset.resizing;

    if (loading) {
      // Back to loading: keep the height the content had, so the page below does not move.
      if (sizes.current.content > 0) root.style.minBlockSize = `${sizes.current.content}px`;
      return;
    }

    root.style.minBlockSize = "";
    const from = sizes.current.placeholder;
    const to = root.offsetHeight;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still && from > 0 && Math.abs(from - to) > 1) {
      root.style.blockSize = `${from}px`;
      void root.offsetHeight;
      root.dataset.resizing = "";
      root.style.blockSize = `${to}px`;
    }
    settle.current = setTimeout(() => {
      root.style.blockSize = "";
      delete root.dataset.resizing;
      setSwapping(false);
    }, 600);
  }, [loading]);

  React.useEffect(() => () => clearTimeout(settle.current), []);

  const repeat = Number.isFinite(count) ? Math.min(Math.max(Math.trunc(count), 1), MAX_COUNT) : 1;
  const placeholder = (
    <div className="flex flex-col gap-(--ok-space-stack-lg)">
      {Array.from({ length: repeat }, (_, index) => (
        <React.Fragment key={index}>
          {fallback ?? (
            <div className="flex items-start gap-(--ok-space-stack-md)">
              {avatar ? (
                <Skeleton shape="avatar" size={avatarSize} animation={animation} speed={speed} />
              ) : null}
              <SkeletonText
                lines={lines}
                animation={animation}
                speed={speed}
                stagger={stagger}
                className="min-w-0 flex-1"
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const status = loading
    ? (label ?? messages.loading)
    : announced
      ? (doneLabel ?? messages.done)
      : "";

  return (
    <div
      {...props}
      ref={rootRef}
      aria-busy={loading}
      data-slot="skeleton-region"
      data-state={loading ? "loading" : "loaded"}
      className={cn("ok-skeleton-region", className)}
      style={style}
    >
      <span role="status" data-slot="skeleton-region-status" className="sr-only">
        {status}
      </span>
      {loading ? (
        <div
          aria-hidden="true"
          data-slot="skeleton-region-placeholder"
          data-delayed={delay > 0 ? "" : undefined}
          style={
            delay > 0 ? ({ "--ok-skeleton-delay": `${delay}ms` } as React.CSSProperties) : undefined
          }
        >
          {placeholder}
        </div>
      ) : (
        <>
          {swapping ? (
            <div aria-hidden="true" data-slot="skeleton-region-leaving">
              {placeholder}
            </div>
          ) : null}
          <div
            ref={contentRef}
            data-slot="skeleton-region-content"
            data-entering={swapping ? "" : undefined}
            className="flow-root"
          >
            {children}
          </div>
        </>
      )}
    </div>
  );
}

export { SkeletonRegion };
export type { SkeletonRegionProps };
