// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowShrink02Icon, FullScreenIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { Icon } from "@/components/okui/icon";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import { DURATION_MS, EASE_DRAWER } from "@/lib/okui/motion";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import {
  DEFAULT_RADIUS,
  RADIUS_REM,
  hasCustomColors,
  usePreviewSettings,
} from "../../_lib/preview-settings";

const FULL_EASE = `cubic-bezier(${EASE_DRAWER.join(",")})`;
const FULL_MS = Math.round(DURATION_MS.modal * 1.4);

// The look of the full-screen layer while it still sits over the example it came from: moved so its
// center is the example's center, and clipped to the example's box with its corner radius. It is
// never scaled, so the component inside keeps its size from the page to full screen and back.
function originFrame(box: DOMRect, radius: number): Keyframe {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const insetX = Math.max((vw - box.width) / 2, 0);
  const insetY = Math.max((vh - box.height) / 2, 0);
  const dx = box.left + box.width / 2 - vw / 2;
  const dy = box.top + box.height / 2 - vh / 2;
  return {
    transform: `translate(${dx}px, ${dy}px)`,
    clipPath: `inset(${insetY}px ${insetX}px round ${radius}px)`,
  };
}
const FULL_FRAME: Keyframe = { transform: "none", clipPath: "inset(0px round 0px)" };

// The stage of a component page: the live example in a framed canvas with a reload and an expand
// button in its corner, and its source in a panel below. Direction, color mode, shape and radius
// come from the settings sheet in the header and apply to the canvas only, never to the page around
// it. The example arrives rendered, and so does its source.
export function PreviewStage({
  locale,
  preview,
  code,
  title,
  collapsible,
}: {
  locale: Locale;
  preview: ReactNode;
  code: ReactNode;
  /** The file name shown above the source. */
  title: string;
  /** Whether the source is long enough to need the expand toggle. */
  collapsible: boolean;
}) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const { dir: storedDir, theme, shape, radius } = settings;
  const dir = storedDir ?? DIRECTION[locale];
  const [expanded, setExpanded] = useState(false);
  // Reload remounts the example, so its own state starts again.
  const [run, setRun] = useState(0);
  const [full, setFull] = useState(false);
  const [fullRun, setFullRun] = useState(0);
  // Whether there is anything to reload: the example has an animation that never ends, or it has
  // changed since it settled (a press, a state, an open popup). A still example shows no reload.
  const [replayable, setReplayable] = useState(false);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    let observer: MutationObserver | undefined;
    // The example loads and settles first; what it does while loading does not count.
    const timer = setTimeout(() => {
      const endless = canvasEl
        .getAnimations({ subtree: true })
        .some((animation) => animation.effect?.getComputedTiming().iterations === Infinity);
      if (endless) {
        setReplayable(true);
        return;
      }
      observer = new MutationObserver(() => setReplayable(true));
      observer.observe(canvasEl, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true,
      });
    }, 700);
    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [run]);
  const dialog = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // Opens the full-screen layer out of the example's box, and closes it back into the same box.
  function animateFull(direction: "open" | "close") {
    const layer = dialog.current;
    const canvasEl = canvasRef.current;
    if (!layer || !canvasEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return Promise.resolve();
    }
    const radius = Number.parseFloat(getComputedStyle(canvasEl).borderTopLeftRadius) || 0;
    const origin = originFrame(canvasEl.getBoundingClientRect(), radius);
    const frames = direction === "open" ? [origin, FULL_FRAME] : [FULL_FRAME, origin];
    return layer
      .animate(frames, { duration: FULL_MS, easing: FULL_EASE, fill: "both" })
      .finished.then(
        () => undefined,
        () => undefined,
      );
  }

  function openFull() {
    flushSync(() => setFull(true));
    dialog.current?.showModal();
    void animateFull("open");
  }

  async function closeFull() {
    if (closing.current) return;
    closing.current = true;
    await animateFull("close");
    dialog.current?.close();
  }

  const canvas = {
    dir,
    "data-ok-shape": shape,
    "data-ok-colors": hasCustomColors(settings) ? "" : undefined,
    style:
      radius === DEFAULT_RADIUS
        ? undefined
        : ({ "--ok-radius": `${RADIUS_REM[radius]}rem` } as CSSProperties),
    className: `stage-canvas ${theme ?? ""}`,
  };

  return (
    <div className="stage">
      <div className="stage-frame">
        <div ref={canvasRef} data-testid="preview" {...canvas}>
          <Fragment key={run}>
            <FieldLookProvider variant={settings.variant} focusRing={settings.ring}>
              {preview}
            </FieldLookProvider>
          </Fragment>
        </div>
        <div className="stage-tools">
          {replayable ? (
            <button
              type="button"
              className="stage-tool ok-focus-ring ok-press"
              aria-label={m.reloadExample}
              title={m.reloadExample}
              onClick={() => {
                setReplayable(false);
                setRun((value) => value + 1);
              }}
            >
              <Icon icon={RefreshIcon} size={18} />
            </button>
          ) : null}
          <button
            type="button"
            className="stage-tool ok-focus-ring ok-press"
            aria-label={m.expandExample}
            title={m.expandExample}
            aria-haspopup="dialog"
            onClick={openFull}
          >
            <Icon icon={FullScreenIcon} size={18} />
          </button>
        </div>
      </div>
      <dialog
        ref={dialog}
        aria-label={m.expandExample}
        className="stage-full"
        onCancel={(event) => {
          // Escape plays the shrink first.
          event.preventDefault();
          void closeFull();
        }}
        onClose={() => {
          closing.current = false;
          dialog.current?.getAnimations().forEach((animation) => animation.cancel());
          setFull(false);
        }}
      >
        {full ? (
          <div {...canvas} className={`${canvas.className} stage-canvas-full`}>
            <Fragment key={fullRun}>
              <FieldLookProvider variant={settings.variant} focusRing={settings.ring}>
                {preview}
              </FieldLookProvider>
            </Fragment>
          </div>
        ) : null}
        <div className="stage-tools">
          {replayable ? (
            <button
              type="button"
              className="stage-tool ok-focus-ring ok-press"
              aria-label={m.reloadExample}
              title={m.reloadExample}
              onClick={() => setFullRun((value) => value + 1)}
            >
              <Icon icon={RefreshIcon} size={18} />
            </button>
          ) : null}
          <button
            type="button"
            className="stage-tool ok-focus-ring ok-press"
            aria-label={m.closeExample}
            title={m.closeExample}
            onClick={() => void closeFull()}
          >
            <Icon icon={ArrowShrink02Icon} size={18} />
          </button>
        </div>
      </dialog>
      <div
        className="stage-code"
        role="region"
        aria-label={m.code}
        data-expanded={expanded ? "" : undefined}
        data-collapsible={collapsible ? "" : undefined}
      >
        <div className="stage-code-bar">
          <span className="stage-code-chip">{title}</span>
        </div>
        {code}
        {collapsible ? (
          <button
            type="button"
            className="stage-expand ok-focus-ring"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? m.collapseCode : m.expandCode}
          </button>
        ) : null}
      </div>
    </div>
  );
}
