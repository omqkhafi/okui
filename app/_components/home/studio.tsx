// SPDX-License-Identifier: Apache-2.0
"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";

import { Icon } from "@/components/okui/icon";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CopyIcon } from "@/lib/okui/icons/copy";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { DEFAULT_SETTINGS, usePreviewSettings } from "../../_lib/preview-settings";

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
            <Icon icon={ChevronRightIcon} size={14} />
          </Link>
        </article>
      ))}
    </section>
  );
}

// One line to start with: a component, and the theme chosen in the settings sheet, if any.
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
        <Icon icon={copied ? CheckIcon : CopyIcon} size={16} />
      </button>
    </div>
  );
}
