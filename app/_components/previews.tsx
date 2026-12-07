// SPDX-License-Identifier: Apache-2.0
import { ArrowRight01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";

import { Icon } from "@/components/okui/icon";

import type { Locale } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";

function Cell({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {children}
      <code dir="ltr" className="text-xs text-muted-foreground">
        {caption}
      </code>
    </div>
  );
}

const ICON = (locale: Locale) => (
  <div className="flex flex-wrap items-end justify-center gap-8">
    <Cell caption='flip="auto"'>
      <Icon icon={ArrowRight01Icon} size={28} />
    </Cell>
    <Cell caption='flip="never"'>
      <Icon icon={ArrowRight01Icon} size={28} flip="never" />
    </Cell>
    <Cell caption="Search01Icon">
      <Icon icon={Search01Icon} size={28} />
    </Cell>
    <Cell caption="aria-label">
      <Icon icon={Tick02Icon} size={28} aria-label={siteMessages[locale].copied} />
    </Cell>
  </div>
);

const RADII = ["control", "surface", "badge", "avatar", "check"] as const;

const FOUNDATION = () => (
  <div className="flex flex-col gap-6">
    <div className="flex flex-wrap items-end justify-center gap-6">
      {RADII.map((name) => (
        <Cell key={name} caption={`--ok-radius-${name}`}>
          <div
            className="size-14 border border-border-strong bg-muted"
            style={{ borderRadius: `var(--ok-radius-${name})` }}
          />
        </Cell>
      ))}
    </div>
    <div className="flex justify-center">
      <button
        type="button"
        className="ok-press ok-focus-ring ok-hover min-h-(--ok-control-lg) rounded-(--ok-radius-control) bg-primary px-4 text-sm text-primary-foreground"
      >
        <code>ok-press ok-hover</code>
      </button>
    </div>
  </div>
);

const SWATCHES = [
  "background",
  "foreground",
  "primary",
  "secondary",
  "muted",
  "accent",
  "border",
  "border-strong",
  "success",
  "warning",
  "info",
  "danger",
] as const;

const THEME_NEUTRAL = () => (
  <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
    {SWATCHES.map((name) => (
      <Cell key={name} caption={name}>
        <div
          className="size-12 rounded-(--ok-radius-control) border border-border-strong"
          style={{ backgroundColor: `var(--${name})` }}
        />
      </Cell>
    ))}
  </div>
);

export const PREVIEWS: Record<string, (locale: Locale) => ReactNode> = {
  icon: ICON,
  foundation: FOUNDATION,
  "theme-neutral": THEME_NEUTRAL,
};
