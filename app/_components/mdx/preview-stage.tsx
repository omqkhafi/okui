// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { MaximizeIcon } from "@/lib/okui/icons/maximize";
import { MinimizeIcon } from "@/lib/okui/icons/minimize";
import { PaletteIcon } from "@/lib/okui/icons/palette";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { DURATION_MS, EASE_DRAWER } from "@/lib/okui/motion";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { LOOK_TOKEN, loadingSteps } from "../../_lib/loading-steps";
import { siteMessages } from "../../_lib/messages";
import { formatOutcome, JsonText, OutcomeContext } from "./outcome";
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

// One line of status under the placeholder, rolling through a few sentences about the component and
// the stored look. Drawn by CSS alone (see `.stage-line` in globals.css), so it runs before React is
// there; screen readers get the one "Loading example" status beside it instead. The body script
// writes the look's words into the `data-look` attribute of the `data-pv="look"` node, which CSS draws
// (an attribute, not text, so React finds the markup it rendered).
// System or custom colors of a chart example: two states, so one toggle in the corner group of the
// stage. Custom is the example's own and the default, so the toggle rests unpressed; pressed means
// system colors. The tooltip says what a press does.
function ColorsToggle({
  label,
  tip,
  pressed,
  onPressedChange,
}: {
  label: string;
  tip: string;
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toggle
            aria-label={label}
            pressed={pressed}
            onPressedChange={onPressedChange}
            className="stage-tool-toggle"
          />
        }
      >
        <Icon icon={PaletteIcon} size={18} />
      </TooltipTrigger>
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  );
}

function LoadingLine({ locale, subject }: { locale: Locale; subject: string }) {
  return (
    <span className="stage-line" aria-hidden="true">
      {loadingSteps(locale, subject).map((step) => {
        const [before, after] = step.split(LOOK_TOKEN);
        return (
          <span key={step}>
            {before}
            {after !== undefined ? (
              <>
                <bdi className="stage-look" data-pv="look" suppressHydrationWarning />
                {after}
              </>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

// The stage of a component page: the live example in a framed canvas with a reload and an expand
// button in its corner, and its source in a panel below. Direction, color mode, shape and radius
// come from the settings sheet in the header and apply to the canvas only, never to the page around
// it. The example arrives rendered, and so does its source.
export function PreviewStage({
  locale,
  preview,
  code,
  title,
  subject,
  skeleton,
  collapsible,
  outcome = false,
  colorSwitch = false,
  fullView = false,
}: {
  locale: Locale;
  preview: ReactNode;
  code: ReactNode;
  /** The file name shown above the source. */
  title: string;
  /** The component's name, said in the sentences shown while the example loads. */
  subject: string;
  /** The shape of the placeholder drawn while the example loads. */
  skeleton: "bar" | "pill" | "list";
  /** Whether the source is long enough to need the expand toggle. */
  collapsible: boolean;
  /** Whether the example reports its value, so the stage shows the Outcome block. */
  outcome?: boolean;
  /** Shows the System | Custom switch of series colors, for a chart's first example. */
  colorSwitch?: boolean;
  /** The example fills the canvas, with no padding around it. */
  fullView?: boolean;
}) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const { dir: storedDir, theme, shape, radius } = settings;
  const dir = storedDir ?? DIRECTION[locale];
  const [expanded, setExpanded] = useState(false);
  // The colors of a chart example: the theme's own, or the colorful set. It starts on Custom, which
  // is what the example sets.
  const [chartColors, setChartColors] = useState<"system" | "custom">("custom");
  // The Outcome block starts closed; what the example reports is kept while it is.
  const [outcomeOpen, setOutcomeOpen] = useState(false);
  // The source panel starts open and can be folded to its bar.
  const [codeOpen, setCodeOpen] = useState(true);
  // What the example reported, by field: `""` holds a value that came with no name. One unnamed value
  // is shown as it is, and named ones as an object. Written as JSON.
  const [reported, setReported] = useState<Record<string, unknown>>({});
  const report = useCallback((value: unknown, name?: unknown) => {
    const key = typeof name === "string" ? name : "";
    setReported((current) => ({ ...current, [key]: value }));
  }, []);
  const keys = Object.keys(reported);
  const result =
    keys.length === 0
      ? null
      : formatOutcome(keys.length === 1 && keys[0] === "" ? reported[""] : reported);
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
    "data-pv": "shape radius colors scope dir mode",
    suppressHydrationWarning: true,
    "data-skeleton": skeleton,
    "data-ok-shape": shape,
    "data-ok-colors": hasCustomColors(settings) ? "" : undefined,
    // A canvas with colors of its own casts its shadows in their ink.
    "data-ok-scope": hasCustomColors(settings) ? "" : undefined,
    "data-chart-colors": colorSwitch ? chartColors : undefined,
    "data-full-view": fullView ? "" : undefined,
    style:
      radius === DEFAULT_RADIUS
        ? undefined
        : ({ "--ok-radius": `${RADIUS_REM[radius]}rem` } as CSSProperties),
    className: `stage-canvas ${theme ?? ""}`,
  };

  return (
    <OutcomeContext value={report}>
      <div className="stage">
        <div className="stage-frame" data-pv="busy" suppressHydrationWarning>
          <span className="stage-loading" role="status">
            {m.loadingExample}
          </span>
          <LoadingLine locale={locale} subject={subject} />
          <div ref={canvasRef} data-testid="preview" {...canvas}>
            <Fragment key={run}>
              <FieldLookProvider
                variant={settings.variant}
                focusRing={settings.ring}
                depth={settings.depth ?? undefined}
              >
                {preview}
              </FieldLookProvider>
            </Fragment>
          </div>
          <div className="stage-tools">
            {colorSwitch ? (
              <ColorsToggle
                label={m.chartColors}
                tip={chartColors === "system" ? m.chartColorsBack : m.chartColorsUse}
                pressed={chartColors === "system"}
                onPressedChange={(on) => setChartColors(on ? "system" : "custom")}
              />
            ) : null}
            {replayable ? (
              <button
                type="button"
                className="stage-tool ok-focus-ring ok-press"
                aria-label={m.reloadExample}
                title={m.reloadExample}
                onClick={() => {
                  setReplayable(false);
                  setChartColors("custom");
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
              <Icon icon={MaximizeIcon} size={18} />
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
                <FieldLookProvider
                  variant={settings.variant}
                  focusRing={settings.ring}
                  depth={settings.depth ?? undefined}
                >
                  {preview}
                </FieldLookProvider>
              </Fragment>
            </div>
          ) : null}
          <div className="stage-tools">
            {colorSwitch ? (
              <ColorsToggle
                label={m.chartColors}
                tip={chartColors === "system" ? m.chartColorsBack : m.chartColorsUse}
                pressed={chartColors === "system"}
                onPressedChange={(on) => setChartColors(on ? "system" : "custom")}
              />
            ) : null}
            {replayable ? (
              <button
                type="button"
                className="stage-tool ok-focus-ring ok-press"
                aria-label={m.reloadExample}
                title={m.reloadExample}
                onClick={() => {
                  setChartColors("custom");
                  setFullRun((value) => value + 1);
                }}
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
              <Icon icon={MinimizeIcon} size={18} />
            </button>
          </div>
        </dialog>
        <div
          className="stage-code"
          // A group, not a region: a page has many of these, and landmarks must be told apart by name.
          role="group"
          aria-label={`${m.code}: ${title}`}
          data-expanded={expanded ? "" : undefined}
          data-collapsible={collapsible ? "" : undefined}
          data-folded={codeOpen ? undefined : ""}
        >
          <div className="stage-code-bar">
            <span className="stage-code-chip">{title}</span>
            <button
              type="button"
              className="stage-code-toggle ok-focus-ring"
              aria-expanded={codeOpen}
              aria-label={codeOpen ? m.hideCode : m.showCode}
              title={codeOpen ? m.hideCode : m.showCode}
              onClick={() => setCodeOpen((value) => !value)}
            >
              <Icon icon={ChevronDownIcon} size={18} className="stage-outcome-chevron" />
            </button>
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
        {outcome ? (
          <div
            className="stage-outcome"
            role="group"
            aria-label={`${m.outcome}: ${title}`}
            data-open={outcomeOpen ? "" : undefined}
          >
            <div className="stage-outcome-bar">
              <span className="stage-code-chip">{m.outcome}</span>
              <button
                type="button"
                className="stage-code-toggle ok-focus-ring"
                aria-expanded={outcomeOpen}
                aria-label={outcomeOpen ? m.hideOutcome : m.showOutcome}
                title={outcomeOpen ? m.hideOutcome : m.showOutcome}
                onClick={() => setOutcomeOpen((value) => !value)}
              >
                <Icon icon={ChevronDownIcon} size={18} className="stage-outcome-chevron" />
              </button>
            </div>
            {outcomeOpen ? (
              <output
                dir="ltr"
                className="stage-outcome-value"
                data-empty={result === null ? "" : undefined}
              >
                {result === null ? m.outcomeEmpty : <JsonText text={result} />}
              </output>
            ) : null}
          </div>
        ) : null}
      </div>
    </OutcomeContext>
  );
}
