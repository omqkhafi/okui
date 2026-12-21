// SPDX-License-Identifier: Apache-2.0
"use client";

import { AnimatePresence, LazyMotion } from "motion/react";
import * as m from "motion/react-m";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Icon } from "../site-icon";
import { Input } from "@/components/okui/input";
import { Switch } from "@/components/okui/switch";
import { useCopy, useFlash } from "@/hooks/okui/use-micro-interaction";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { MICRO, swapMotion, type MicroName } from "@/lib/okui/micro";

import { MICRO_PAGE, type MicroPageText } from "../../_lib/micro-page";
import type { Locale } from "../../_lib/locale";
import { LabControls, useLab } from "./lab-controls";

const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

function Specimen({
  name,
  hint,
  replay,
  replayLabel,
  children,
}: {
  name: MicroName;
  hint?: string;
  replay?: () => void;
  replayLabel: string;
  children: ReactNode;
}) {
  const entry = MICRO.find((item) => item.name === name)!;
  return (
    <div className="flex min-h-44 min-w-0 flex-col justify-between gap-3 rounded-(--ok-radius-surface) bg-card p-4 text-card-foreground shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span dir="ltr" className="font-mono text-sm font-semibold text-foreground">
            {name}
          </span>
          <span
            dir="ltr"
            className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground tabular-nums"
          >
            <span className="whitespace-nowrap">{entry.ms === 0 ? "0 ms" : `${entry.ms} ms`}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              {entry.token === "none" ? "instant" : entry.token}
            </span>
          </span>
        </div>
        {replay ? (
          <Button variant="ghost" size="sm" className="shrink-0" onClick={replay}>
            {replayLabel}
          </Button>
        ) : null}
      </div>
      <div className="flex min-h-14 min-w-0 flex-wrap items-center gap-3 rounded-(--ok-radius-control) bg-muted/45 px-3 py-2.5">
        {children}
      </div>
      {hint ? <p className="m-0 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

// The copy button of the dictionary: an icon swapped for another in place, and the word spoken.
function CopySpecimen({ text, reduced }: { text: MicroPageText; reduced: boolean }) {
  const { copied, failed, copy } = useCopy();
  const word = failed ? text.copyFailed : copied ? text.copied : text.copy;
  return (
    <LazyMotion features={loadFeatures}>
      <Button variant="secondary" onClick={() => copy(text.copySample)}>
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
        {word}
      </Button>
      <span role="status" className="sr-only">
        {copied ? text.copied : ""}
      </span>
    </LazyMotion>
  );
}

// A number whose changed digits roll in and whose other digits stay where they are.
function RollingNumber({ value }: { value: number }) {
  const digits = String(value).padStart(4, "0").split("");
  return (
    <span dir="ltr" className="text-3xl font-semibold tabular-nums" aria-live="polite">
      {digits.map((digit, index) => (
        <span key={`${index}-${digit}`} className="ok-roll inline-block">
          {digit}
        </span>
      ))}
    </span>
  );
}

/** Every micro interaction of the dictionary, live, with a quarter-speed and a reduced-motion switch. */
export function MicroLab({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  const lab = useLab();
  const [checked, setChecked] = useState(false);
  const [on, setOn] = useState(false);
  const [round, setRound] = useState(0);
  const [bad, setBad] = useState(false);
  const [total, setTotal] = useState(1280);
  const { ref, flash } = useFlash<HTMLButtonElement>();

  return (
    <div className="not-prose my-6 flex flex-col gap-4" style={lab.style}>
      <LabControls text={t} lab={lab} />
      <div
        role="group"
        aria-label={t.labRegion}
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        <Specimen name="hover" hint={t.tryHover} replayLabel={t.replay}>
          <Button variant="secondary">{t.save}</Button>
        </Specimen>
        <Specimen name="press" hint={t.tryPress} replayLabel={t.replay}>
          <Button>{t.save}</Button>
        </Specimen>
        <Specimen name="focus" hint={t.tryFocus} replayLabel={t.replay}>
          <Button variant="secondary">{t.save}</Button>
        </Specimen>
        <Specimen name="check" replay={() => setChecked((now) => !now)} replayLabel={t.toggle}>
          <Checkbox
            aria-label={t.toggle}
            checked={checked}
            onCheckedChange={(next) => setChecked(next === true)}
          />
        </Specimen>
        <Specimen name="toggle" replay={() => setOn((now) => !now)} replayLabel={t.toggle}>
          <Switch aria-label={t.toggle} checked={on} onCheckedChange={setOn} />
        </Specimen>
        <Specimen name="success" replay={() => flash("success")} replayLabel={t.replay}>
          <Button
            ref={ref}
            variant="secondary"
            className="ok-flash"
            onClick={() => flash("success")}
          >
            {t.save}
          </Button>
        </Specimen>
        <Specimen
          name="error"
          replay={() => {
            setBad(false);
            requestAnimationFrame(() => requestAnimationFrame(() => setBad(true)));
          }}
          replayLabel={t.replay}
        >
          <div className="w-full min-w-0">
            <Input
              fullWidth
              aria-label={t.name}
              defaultValue="ali@"
              aria-invalid={bad || undefined}
              data-invalid={bad ? "" : undefined}
            />
            {bad ? <p className="m-0 mt-1 text-xs text-destructive">{t.invalid}</p> : null}
          </div>
        </Specimen>
        <Specimen name="loading" replayLabel={t.replay}>
          <Button
            variant="secondary"
            loadingText={t.save}
            successText={t.saved}
            onClick={() => new Promise((resolve) => setTimeout(resolve, 900))}
          >
            {t.save}
          </Button>
        </Specimen>
        <Specimen name="copy" replayLabel={t.replay}>
          <CopySpecimen text={t} reduced={lab.reduced} />
        </Specimen>
        <Specimen name="enter" replay={() => setRound((now) => now + 1)} replayLabel={t.replay}>
          <ul key={round} className="m-0 flex w-full list-none flex-col gap-1 p-0 text-sm">
            {t.items.map((item, index) => (
              <li
                key={item}
                data-enter=""
                style={{ "--ok-i": index } as React.CSSProperties}
                className="ok-rise rounded-(--ok-radius-control) bg-card px-3 py-1"
              >
                {item}
              </li>
            ))}
          </ul>
        </Specimen>
        <Specimen
          name="count"
          replay={() => setTotal((now) => now + 1 + Math.floor(Math.random() * 90))}
          replayLabel={t.again}
        >
          <RollingNumber value={total} />
        </Specimen>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{t.slowNote}</p>
      <p className="m-0 text-xs text-muted-foreground">{t.reduceNote}</p>
    </div>
  );
}
