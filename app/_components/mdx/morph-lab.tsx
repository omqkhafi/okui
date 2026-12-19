// SPDX-License-Identifier: Apache-2.0
"use client";

import { AnimatePresence, LazyMotion, useIsPresent } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "../site-icon";
import { useMorph } from "@/hooks/okui/use-morph";
import { CloseIcon } from "@/lib/okui/icons/close";
import { SearchIcon } from "@/lib/okui/icons/search";
import { MORPH, faceMotion, morphOrder, morphTransition, partMotion } from "@/lib/okui/morph";

import type { Locale } from "../../_lib/locale";
import { MICRO_PAGE, type MicroPageText } from "../../_lib/micro-page";
import { LabControls, useLab } from "./lab-controls";

const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

type Lab = ReturnType<typeof useLab>;

function Card({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <div className="flex min-h-44 min-w-0 flex-col justify-between gap-4 rounded-(--ok-radius-surface) bg-card p-4 text-card-foreground shadow-md">
      <p className="m-0 text-sm font-medium">{title}</p>
      <div className="flex min-h-24 min-w-0 items-center">{children}</div>
      {hint ? <p className="m-0 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// One face of the surface. It sits against the start edge at its natural width, so the surface can
// measure it; the one that is leaving cannot be reached, and its parts clear before the next face's
// arrive.
function Face({
  face,
  lab,
  measure,
  className,
  children,
}: {
  face: string;
  lab: Lab;
  measure: (node: HTMLElement | null) => void;
  className?: string;
  children: ReactNode;
}) {
  const present = useIsPresent();
  return (
    <m.div
      ref={measure}
      data-face={face}
      inert={!present}
      className={`col-start-1 row-start-1 w-max self-start justify-self-start whitespace-nowrap ${className ?? ""}`}
      {...faceMotion({ reduced: lab.reduced, slow: lab.factor })}
    >
      {children}
    </m.div>
  );
}

function Part({ lab, index = 0, children }: { lab: Lab; index?: number; children: ReactNode }) {
  return (
    <m.span
      className="inline-flex items-center"
      {...partMotion({ reduced: lab.reduced, index, slow: lab.factor })}
    >
      {children}
    </m.span>
  );
}

// After the first change, hands the focus to the control that is now in the face that is shown.
function useFocusAfter(
  on: boolean,
  onRef: React.RefObject<HTMLElement | null>,
  offRef: React.RefObject<HTMLElement | null>,
) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    (on ? onRef : offRef).current?.focus();
  }, [on, onRef, offRef]);
}

function Surface({
  lab,
  morph,
  radius,
  className,
  children,
}: {
  lab: Lab;
  morph: ReturnType<typeof useMorph>;
  radius: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <m.div
      className={`relative grid overflow-hidden bg-secondary transition-[border-radius,background-color,box-shadow] duration-(--ok-dur-morph) ease-(--ok-ease-out) ${radius} ${className ?? ""}`}
      initial={false}
      animate={{ width: morph.size.width ?? "auto", height: morph.size.height ?? "auto" }}
      transition={morphTransition({ reduced: lab.reduced, grow: morph.grow, slow: lab.factor })}
    >
      <AnimatePresence initial={false}>{children}</AnimatePresence>
    </m.div>
  );
}

function ConfirmSpecimen({ t, lab }: { t: MicroPageText; lab: Lab }) {
  const [asking, setAsking] = useState(false);
  const [said, setSaid] = useState("");
  const morph = useMorph({ reduced: lab.reduced });
  const trigger = useRef<HTMLButtonElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useFocusAfter(asking, cancel, trigger);
  return (
    <Card title={t.morphA}>
      <Surface lab={lab} morph={morph} radius="rounded-(--ok-radius-control)">
        <Face
          key={asking ? "ask" : "rest"}
          face={asking ? "ask" : "rest"}
          lab={lab}
          measure={morph.measure}
          className="inline-flex items-center gap-1 p-0.5"
        >
          {asking ? (
            <>
              <Part lab={lab}>
                <span className="px-2 text-sm">{t.sure}</span>
              </Part>
              <Part lab={lab} index={1}>
                <Button
                  ref={cancel}
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setAsking(false);
                    setSaid(t.stateRest);
                  }}
                >
                  {t.cancel}
                </Button>
              </Part>
              <Part lab={lab} index={2}>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setAsking(false);
                    setSaid(t.stateRest);
                  }}
                >
                  {t.confirm}
                </Button>
              </Part>
            </>
          ) : (
            <Part lab={lab}>
              <Button
                ref={trigger}
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAsking(true);
                  setSaid(t.stateConfirm);
                }}
              >
                {t.delete}
              </Button>
            </Part>
          )}
        </Face>
      </Surface>
      <span role="status" className="sr-only">
        {said}
      </span>
    </Card>
  );
}

function SearchSpecimen({ t, lab }: { t: MicroPageText; lab: Lab }) {
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const morph = useMorph({ reduced: lab.reduced });
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  useFocusAfter(open, field, trigger);
  const close = () => {
    setOpen(false);
    setSaid(t.stateSearchClosed);
  };
  return (
    <Card title={t.morphB}>
      <Surface lab={lab} morph={morph} radius="rounded-full">
        <Face
          key={open ? "field" : "icon"}
          face={open ? "field" : "icon"}
          lab={lab}
          measure={morph.measure}
          className="inline-flex items-center"
        >
          {open ? (
            <Part lab={lab}>
              <Icon icon={SearchIcon} className="ms-3 size-4 shrink-0 text-muted-foreground" />
              <input
                ref={field}
                aria-label={t.searchLabel}
                placeholder={t.searchPlaceholder}
                className="h-8 w-44 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
                onKeyDown={(event) => {
                  if (event.key === "Escape") close();
                }}
              />
              <Button variant="ghost" size="icon-sm" aria-label={t.panelClose} onClick={close}>
                <Icon icon={CloseIcon} />
              </Button>
            </Part>
          ) : (
            <Part lab={lab}>
              <Button
                ref={trigger}
                variant="ghost"
                size="icon"
                aria-label={t.searchLabel}
                onClick={() => {
                  setOpen(true);
                  setSaid(t.stateSearch);
                }}
              >
                <Icon icon={SearchIcon} />
              </Button>
            </Part>
          )}
        </Face>
      </Surface>
      <span role="status" className="sr-only">
        {said}
      </span>
    </Card>
  );
}

function PanelSpecimen({ t, lab }: { t: MicroPageText; lab: Lab }) {
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const morph = useMorph({ reduced: lab.reduced, axis: "both" });
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  useFocusAfter(open, close, trigger);
  return (
    <Card title={t.morphC}>
      <Surface
        lab={lab}
        morph={morph}
        radius={open ? "rounded-(--ok-radius-surface-lg)" : "rounded-(--ok-radius-control)"}
        className={open ? "bg-popover shadow-lg" : ""}
      >
        <Face
          key={open ? "panel" : "pill"}
          face={open ? "panel" : "pill"}
          lab={lab}
          measure={morph.measure}
          className={open ? "flex w-64 flex-col gap-2 p-4" : "inline-flex items-center p-0.5"}
        >
          {open ? (
            <>
              <Part lab={lab}>
                <span className="text-sm font-medium">{t.panelTitle}</span>
              </Part>
              <Part lab={lab} index={1}>
                <span className="block text-wrap text-sm text-muted-foreground">{t.panelBody}</span>
              </Part>
              <Part lab={lab} index={2}>
                <Button
                  ref={close}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setOpen(false);
                    setSaid(t.statePanelClosed);
                  }}
                >
                  {t.panelClose}
                </Button>
              </Part>
            </>
          ) : (
            <Part lab={lab}>
              <Button
                ref={trigger}
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(true);
                  setSaid(t.statePanel);
                }}
              >
                {t.pill}
              </Button>
            </Part>
          )}
        </Face>
      </Surface>
      <span role="status" className="sr-only">
        {said}
      </span>
    </Card>
  );
}

// The order of the parts, drawn to scale from the same numbers the morph reads. Time runs along the
// line, so the picture reads from the start edge of the page in either language.
function Sequence({ t }: { t: MicroPageText }) {
  const total = 0.4;
  const rows = [
    {
      label: t.opening,
      order: morphOrder("open"),
      frame: MORPH.grow,
      content: MORPH.in,
    },
    {
      label: t.closing,
      order: morphOrder("close"),
      frame: MORPH.shrink,
      content: MORPH.out,
    },
  ];
  const pct = (seconds: number) => `${(seconds / total) * 100}%`;
  const ms = (seconds: number) => `${Math.round(seconds * 1000)} ms`;
  return (
    <div className="flex flex-col gap-4 rounded-(--ok-radius-surface) bg-card p-5 text-card-foreground shadow-md">
      <p className="m-0 text-sm font-medium">{t.morphSequence}</p>
      <div className="flex w-full flex-col gap-4">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-2">
            <p className="m-0 text-xs font-medium text-muted-foreground">{row.label}</p>
            {(
              [
                [t.frame, row.order.frame, row.frame, "bg-primary"],
                [t.content, row.order.content, row.content, "bg-foreground/35"],
              ] as const
            ).map(([name, start, length, tone]) => (
              <div key={name} className="flex items-center gap-3">
                <span className="w-16 shrink-0 text-xs">{name}</span>
                <div className="relative h-2.5 flex-1 rounded-full bg-muted">
                  <span
                    className={`absolute inset-block-0 rounded-full ${tone}`}
                    style={{ insetInlineStart: pct(start), inlineSize: pct(length) }}
                  />
                </div>
                <span
                  dir="ltr"
                  className="w-14 shrink-0 text-end text-xs text-muted-foreground tabular-nums"
                >
                  {ms(length)}
                </span>
              </div>
            ))}
          </div>
        ))}
        <div
          dir="ltr"
          className="ms-19 me-17 flex justify-between text-[11px] text-muted-foreground tabular-nums"
        >
          <span>0 ms</span>
          <span>100 ms</span>
          <span>200 ms</span>
          <span>300 ms</span>
          <span>400 ms</span>
        </div>
      </div>
    </div>
  );
}

/** The morphs of the page, live: a button into a question, an icon into a field, a pill into a panel. */
export function MorphLab({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  const lab = useLab();
  return (
    <div className="not-prose my-6 flex flex-col gap-4" style={lab.style}>
      <LabControls text={t} lab={lab} />
      <LazyMotion features={loadFeatures}>
        <div
          role="group"
          aria-label={t.morphRegion}
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        >
          <ConfirmSpecimen t={t} lab={lab} />
          <SearchSpecimen t={t} lab={lab} />
          <PanelSpecimen t={t} lab={lab} />
        </div>
      </LazyMotion>
      <p className="m-0 text-xs text-muted-foreground">{t.reduceNote}</p>
    </div>
  );
}

/** The order the frame and the content move in, drawn to scale. */
export function MorphSequence({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  return (
    <div className="not-prose my-6">
      <Sequence t={t} />
    </div>
  );
}
