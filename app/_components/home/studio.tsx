// SPDX-License-Identifier: Apache-2.0
"use client";

import { ArrowRight01Icon, Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";

import { Icon } from "@/components/okui/icon";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { ACCENT_HEX, BASE_HEX } from "../../_lib/preview-colors";
import {
  DEFAULT_SETTINGS,
  setPreviewSettings,
  usePreviewSettings,
  type PreviewAccent,
  type PreviewBase,
  type Shape,
} from "../../_lib/preview-settings";

export type WallCell = {
  /** The example that runs, as `item/name`. */
  name: string;
  title: string;
  href: string;
  /** How many of the twelve columns the cell takes on a wide screen. */
  span: 3 | 4 | 8;
  /** Two rows tall. */
  tall?: boolean;
  example: ReactNode;
};

// A few of each; the settings sheet in the header has every base and accent.
const ACCENTS: PreviewAccent[] = ["blue", "violet", "rose", "orange", "emerald"];
const BASES: PreviewBase[] = ["neutral", "slate", "stone", "mauve"];
const INSTALL = "bunx --bun shadcn@latest add";

// Real components, running, on the page's own surface: the page wears the chosen theme as a
// whole, so the wall needs no theme of its own. Only the direction is the wall's.
export function Wall({ locale, cells }: { locale: Locale; cells: WallCell[] }) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const dir = settings.dir ?? DIRECTION[locale];
  return (
    <section className="wall" aria-label={m.studio.label}>
      {cells.map((cell, index) => (
        <article
          key={cell.name}
          className="wall-cell"
          data-span={cell.span}
          data-tall={cell.tall ? "" : undefined}
          style={{ "--i": index } as CSSProperties}
        >
          <div className="wall-stage" dir={dir}>
            {cell.example}
          </div>
          <Link href={cell.href} className="wall-name ok-focus-ring">
            <span>{cell.title}</span>
            <Icon icon={ArrowRight01Icon} size={14} />
          </Link>
        </article>
      ))}
    </section>
  );
}

// The theme tools, floating over the page they change. They write the same settings as the sheet
// in the header, so the look chosen here is also the look of every example in the docs.
export function Dock({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const dir = settings.dir ?? DIRECTION[locale];
  return (
    <div className="dock" role="group" aria-label={m.studio.dock}>
      <div className="dock-dots" role="group" aria-label={m.studio.accent}>
        <button
          type="button"
          className="dock-dot ok-focus-ring ok-press"
          aria-label={m.studio.neutral}
          title={m.studio.neutral}
          aria-pressed={settings.accent === null}
          style={{ "--dot": "var(--foreground)" } as CSSProperties}
          onClick={() => setPreviewSettings({ accent: null })}
        />
        {ACCENTS.map((accent) => (
          <button
            key={accent}
            type="button"
            className="dock-dot ok-focus-ring ok-press"
            aria-label={accent}
            title={accent}
            aria-pressed={settings.accent === accent}
            style={{ "--dot": ACCENT_HEX[accent] } as CSSProperties}
            onClick={() => setPreviewSettings({ accent })}
          />
        ))}
      </div>
      <div className="dock-dots dock-bases" role="group" aria-label={m.studio.base}>
        {BASES.map((base) => (
          <button
            key={base}
            type="button"
            className="dock-dot ok-focus-ring ok-press"
            aria-label={base}
            title={base}
            aria-pressed={settings.base === base}
            style={{ "--dot": BASE_HEX[base] } as CSSProperties}
            onClick={() => setPreviewSettings({ base })}
          />
        ))}
      </div>
      <Segmented
        aria-label={m.shape}
        size="sm"
        value={settings.shape}
        onValueChange={(value) => {
          if (value) setPreviewSettings({ shape: value as Shape });
        }}
      >
        <SegmentedItem value="sharp">{m.sharp}</SegmentedItem>
        <SegmentedItem value="rounded">{m.rounded}</SegmentedItem>
        <SegmentedItem value="pill">{m.pill}</SegmentedItem>
      </Segmented>
      <Segmented
        aria-label={m.direction}
        size="sm"
        value={dir}
        onValueChange={(value) => {
          if (value) setPreviewSettings({ dir: value as "ltr" | "rtl", dirLocale: locale });
        }}
      >
        <SegmentedItem value="ltr">LTR</SegmentedItem>
        <SegmentedItem value="rtl">RTL</SegmentedItem>
      </Segmented>
    </div>
  );
}

// One line to start with: a component, and the theme the reader chose in the dock, if any.
export function InstallLine({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const [copied, setCopied] = useState(false);
  const items = ["@okui/button"];
  if (settings.base !== DEFAULT_SETTINGS.base) items.push(`@okui/theme-${settings.base}`);
  if (settings.accent) items.push(`@okui/theme-accent-${settings.accent}`);
  const command = `${INSTALL} ${items.join(" ")}`;
  const copy = () => {
    void navigator.clipboard.writeText(command).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className="install-line" role="group" aria-label={m.studio.install} dir="ltr">
      <code>{command}</code>
      <button
        type="button"
        className="install-copy ok-focus-ring ok-press"
        aria-label={copied ? m.copied : m.copyCommand}
        onClick={copy}
      >
        <Icon icon={copied ? Tick02Icon : Copy01Icon} size={16} />
      </button>
    </div>
  );
}
