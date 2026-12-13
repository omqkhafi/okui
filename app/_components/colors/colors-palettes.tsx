// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { CopyIcon } from "@/lib/okui/icons/copy";

import { toOklchString } from "../../_lib/color";
import {
  capital,
  colorContrast,
  colorValue,
  fill,
  paletteText,
  partNames,
  wcagLevel,
  type ColorsPart,
  type WcagLevel,
} from "../../_lib/colors-page";
import type { SiteMessages } from "../../_lib/messages";
import {
  TAILWIND_STEPS,
  paletteScale,
  type PaletteGroup,
  type PaletteName,
  type TailwindStep,
} from "../../_lib/palettes";
import { copyWithNotice, useFormat, useNotice } from "./colors-store";

type Messages = SiteMessages["colorsPage"];

// How each level of contrast is shown: the tone of its badge and a mark, so the state is never told
// by color alone (the badge also says it in words).
const LEVEL_LOOK = {
  aaa: { variant: "success", icon: CheckIcon },
  aa: { variant: "success", icon: CheckIcon },
  large: { variant: "warning", icon: AlertIcon },
  fail: { variant: "destructive", icon: CloseIcon },
} as const satisfies Record<WcagLevel, { variant: string; icon: unknown }>;

/** What a screen reader hears for a step: the contrast on white and on black, each with its level. */
function describe(name: PaletteName, step: TailwindStep, m: Messages) {
  const { white, black } = colorContrast(name, step);
  return `${m.onWhite} ${white}:1 ${m.levels[wcagLevel(white)]}, ${m.onBlack} ${black}:1 ${m.levels[wcagLevel(black)]}`;
}

/** One contrast result as a badge: "White 4.81:1 AA", in the tone of its level. */
function ContrastBadge({ label, ratio, m }: { label: string; ratio: number; m: Messages }) {
  const level = wcagLevel(ratio);
  const { variant, icon } = LEVEL_LOOK[level];
  return (
    <Badge variant={variant} appearance="soft" title={m.levelsHint} className="colors-badge">
      <Icon icon={icon} data-icon="inline-start" aria-hidden="true" />
      <span>{label}</span>
      <bdi dir="ltr">{ratio.toFixed(2)}:1</bdi>
      <span>{m.levels[level]}</span>
    </Badge>
  );
}

function Palette({ name, m }: { name: PaletteName; m: Messages }) {
  const format = useFormat();
  const notice = useNotice();
  const [active, setActive] = useState<TailwindStep | null>(null);
  const scale = paletteScale(name);
  const shown = active ?? 500;
  const contrast = colorContrast(name, shown);
  const copiedAll = notice?.ok === true && notice.key === `${name}:all`;
  return (
    <section
      id={name}
      data-palette={name}
      aria-labelledby={`${name}-title`}
      className="colors-palette"
    >
      <div className="colors-palette-head">
        <h3 id={`${name}-title`}>{capital(name)}</h3>
        <button
          type="button"
          className="colors-copy ok-focus-ring ok-hover"
          onClick={() =>
            copyWithNotice(paletteText(name, format), `${name}:all`, {
              done: fill(m.copiedPalette, { name: capital(name) }),
              failed: m.copyFailed,
            })
          }
        >
          <Icon icon={copiedAll ? CheckIcon : CopyIcon} size={14} />
          {copiedAll ? m.copied : m.copyPalette}
          <span className="sr-only"> {fill(m.palette, { name: capital(name) })}</span>
        </button>
      </div>
      <ul dir="ltr" className="colors-swatches" onMouseLeave={() => setActive(null)}>
        {TAILWIND_STEPS.map((step) => {
          const value = colorValue(name, step, format);
          const text = colorContrast(name, step).text;
          const copied = notice?.ok === true && notice.key === `${name}:${step}`;
          return (
            <li key={step}>
              <button
                type="button"
                className="colors-swatch ok-focus-ring"
                data-copied={copied ? "" : undefined}
                data-active={active === step ? "" : undefined}
                data-step={step}
                aria-label={`${name}-${step}: ${value}`}
                aria-description={describe(name, step, m)}
                onMouseEnter={() => setActive(step)}
                onFocus={() => setActive(step)}
                onBlur={() => setActive(null)}
                onClick={() => {
                  setActive(step);
                  void copyWithNotice(value, `${name}:${step}`, {
                    done: fill(m.copiedColor, { name: `${name}-${step}`, value }),
                    failed: m.copyFailed,
                  });
                }}
              >
                <span
                  aria-hidden="true"
                  className="colors-chip"
                  data-text={text}
                  style={{ backgroundColor: toOklchString(scale[step]) }}
                >
                  {copied ? <Icon icon={CheckIcon} size={16} /> : null}
                </span>
                <span aria-hidden="true" className="colors-step">
                  {step}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {/* One row, always the same height: the name and the value at the start, the two results of
          contrast at the end. It is for the eye; the swatch says the same to a screen reader. */}
      <div className="colors-readout" aria-hidden="true">
        <span className="colors-readout-text">
          <bdi className="colors-readout-name">{`${name}-${shown}`}</bdi>
          <bdi className="colors-readout-value">{colorValue(name, shown, format)}</bdi>
        </span>
        <span className="colors-readout-badges">
          <ContrastBadge label={m.white} ratio={contrast.white} m={m} />
          <ContrastBadge label={m.black} ratio={contrast.black} m={m} />
        </span>
      </div>
    </section>
  );
}

/** The palettes of one part of the page: the neutrals (plain, then tinted) or the colors. */
export function ColorPalettes({ group, m }: { group: ColorsPart | PaletteGroup; m: Messages }) {
  return (
    <div className="colors-grid">
      {partNames(group).map((name) => (
        <Palette key={name} name={name} m={m} />
      ))}
    </div>
  );
}
