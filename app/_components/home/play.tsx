// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  ArrowRight01Icon,
  ChevronRightIcon,
  Redo02Icon,
  Search01Icon,
  SendHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { useState, type ReactNode } from "react";

import { Icon } from "@/components/okui/icon";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages, type SiteMessages } from "../../_lib/messages";
import type { Theme } from "../../_lib/theme";
import { CONTROL } from "../control";

// The tiles are small islands that run real foundation features: the dir attribute, the shape
// presets, ok-press, ok-text, the theme tokens and the motion tokens. Nothing here is a mock-up.

function Tile({
  id,
  title,
  caption,
  controls,
  children,
}: {
  id: string;
  title: string;
  caption: string;
  controls?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="tile" aria-labelledby={`tile-${id}`}>
      <div className="tile-head">
        <h3 id={`tile-${id}`}>{title}</h3>
        {controls}
      </div>
      <div className="tile-stage">{children}</div>
      <p className="tile-caption">{caption}</p>
    </section>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="segmented">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="ok-focus-ring ok-press"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function DirectionTile({ m, locale }: { m: SiteMessages; locale: Locale }) {
  const [dir, setDir] = useState<"ltr" | "rtl">(DIRECTION[locale]);
  return (
    <Tile
      id="direction"
      title={m.play.direction.title}
      caption={m.play.direction.caption}
      controls={
        <button
          type="button"
          className={CONTROL}
          aria-pressed={dir === "rtl"}
          onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}
        >
          {m.play.toggle}
        </button>
      }
    >
      <div dir={dir} className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-5">
          <Icon icon={ArrowRight01Icon} size={28} />
          <Icon icon={ChevronRightIcon} size={28} />
          <Icon icon={Redo02Icon} size={28} />
          <Icon icon={SendHorizontalIcon} size={28} />
          <Icon icon={Search01Icon} size={28} />
        </div>
        <code dir="ltr">dir=&quot;{dir}&quot;</code>
      </div>
    </Tile>
  );
}

function ShapeTile({ m }: { m: SiteMessages }) {
  const [shape, setShape] = useState<"sharp" | "rounded" | "pill">("rounded");
  return (
    <Tile
      id="shape"
      title={m.play.shape.title}
      caption={m.play.shape.caption}
      controls={
        <Segmented
          label={m.shape}
          value={shape}
          onChange={setShape}
          options={[
            { value: "sharp", label: m.sharp },
            { value: "rounded", label: m.rounded },
            { value: "pill", label: m.pill },
          ]}
        />
      }
    >
      <div data-ok-shape={shape} className="flex flex-wrap items-center justify-center gap-4">
        <span className="demo-control">Button</span>
        <span className="demo-surface">Card</span>
        <span className="demo-badge">Badge</span>
      </div>
    </Tile>
  );
}

function PressTile({ m }: { m: SiteMessages }) {
  return (
    <Tile id="press" title={m.play.press.title} caption={m.play.press.caption}>
      <button type="button" className="demo-press ok-press ok-hover ok-focus-ring">
        {m.play.pressMe}
      </button>
    </Tile>
  );
}

function TypeTile({ m }: { m: SiteMessages }) {
  const [on, setOn] = useState(true);
  return (
    <Tile
      id="type"
      title={m.play.type.title}
      caption={m.play.type.caption}
      controls={
        <button type="button" className={CONTROL} aria-pressed={on} onClick={() => setOn(!on)}>
          {on ? m.play.textUtilityOn : m.play.textUtilityOff}
        </button>
      }
    >
      <div className="flex flex-col gap-3 text-center">
        <p lang="ar" dir="rtl" className={`demo-type ${on ? "ok-text" : ""}`}>
          {m.play.sampleArabic}
        </p>
        <p lang="en" dir="ltr" className="demo-type">
          {m.play.sampleLatin}
        </p>
      </div>
    </Tile>
  );
}

const SWATCHES = ["background", "foreground", "primary", "muted", "border-strong"] as const;
const STATUSES = ["success", "warning", "info", "danger"] as const;

function TokensTile({ m }: { m: SiteMessages }) {
  const [theme, setTheme] = useState<Theme>("light");
  return (
    <Tile
      id="tokens"
      title={m.play.tokens.title}
      caption={m.play.tokens.caption}
      controls={
        <Segmented
          label={m.play.stageTheme}
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: m.light },
            { value: "dark", label: m.dark },
          ]}
        />
      }
    >
      <div className={`demo-tokens ${theme}`}>
        <div className="flex gap-2">
          {SWATCHES.map((name) => (
            <span
              key={name}
              title={name}
              className="size-9 rounded-(--ok-radius-control) border border-border-strong"
              style={{ backgroundColor: `var(--${name})` }}
            />
          ))}
        </div>
        <ul className="flex flex-wrap justify-center gap-2">
          {STATUSES.map((name) => (
            <li
              key={name}
              className="rounded-(--ok-radius-badge) px-2.5 py-0.5 text-xs font-medium"
              style={{ backgroundColor: `var(--${name})`, color: `var(--${name}-foreground)` }}
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </Tile>
  );
}

const DURATIONS = [
  ["press", 120],
  ["hover", 150],
  ["popover", 180],
  ["menu", 200],
  ["modal", 300],
] as const;

function MotionTile({ m }: { m: SiteMessages }) {
  const [name, setName] = useState<(typeof DURATIONS)[number][0]>("popover");
  const [moved, setMoved] = useState(false);
  return (
    <Tile
      id="motion"
      title={m.play.motion.title}
      caption={m.play.motion.caption}
      controls={
        <button type="button" className={CONTROL} onClick={() => setMoved(!moved)}>
          {m.play.replay}
        </button>
      }
    >
      <div className="flex w-full flex-col gap-4">
        <div className="demo-track" aria-hidden="true">
          <span
            className="demo-dot"
            data-moved={moved ? "" : undefined}
            style={{
              transitionDuration: `var(--ok-dur-${name})`,
              transitionTimingFunction: "var(--ok-ease-out)",
            }}
          />
        </div>
        <div role="group" aria-label={m.play.motion.title} className="segmented segmented-wrap">
          {DURATIONS.map(([id, ms]) => (
            <button
              key={id}
              type="button"
              aria-pressed={name === id}
              className="ok-focus-ring ok-press"
              onClick={() => {
                setName(id);
                setMoved(!moved);
              }}
            >
              <span dir="ltr">
                {id} {ms}ms
              </span>
            </button>
          ))}
        </div>
      </div>
    </Tile>
  );
}

export function Playground({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  return (
    <div className="tiles">
      <DirectionTile m={m} locale={locale} />
      <ShapeTile m={m} />
      <PressTile m={m} />
      <TypeTile m={m} />
      <TokensTile m={m} />
      <MotionTile m={m} />
    </div>
  );
}
