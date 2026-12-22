// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import type { HomeLang } from "./home-lang";
import { AI_SPECIMENS } from "./specimens-ai";
import { CHART_SPECIMENS } from "./specimens-charts";
import { CONTROL_SPECIMENS } from "./specimens-controls";
import { SURFACE_SPECIMENS } from "./specimens-surface";

const EXTRA_SPECIMENS: Record<string, (props: { lang: HomeLang }) => ReactNode> = {
  ...CONTROL_SPECIMENS,
  ...SURFACE_SPECIMENS,
  ...CHART_SPECIMENS,
  ...AI_SPECIMENS,
};

/**
 * Renders the bespoke miniature specimen for any non-featured component card.
 * Loaded lazily in a separate chunk so initial homepage opening stays minimal.
 */
export function ExtraSpecimen({
  item,
  lang,
  title,
  description,
}: {
  item: string;
  lang: HomeLang;
  title: string;
  description: string;
}) {
  const Render = EXTRA_SPECIMENS[item];
  if (Render) return <Render lang={lang} />;
  return (
    <div className="sp-surface sp-catalog" aria-hidden="true">
      <span className="sp-pill sp-pill-soft sp-catalog-token" dir="ltr">
        @okui/{item}
      </span>
      <p className="sp-catalog-title">{title}</p>
      <p className="sp-catalog-desc">{description}</p>
    </div>
  );
}
