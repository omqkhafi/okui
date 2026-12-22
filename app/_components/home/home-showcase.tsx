// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";

import { AppsIcon } from "@/lib/okui/icons/apps";
import { BellIcon } from "@/lib/okui/icons/bell";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CommandIcon } from "@/lib/okui/icons/command";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { GlobeIcon } from "@/lib/okui/icons/globe";
import { LayersIcon } from "@/lib/okui/icons/layers";
import { LockIcon } from "@/lib/okui/icons/lock";
import { PaintBucketIcon } from "@/lib/okui/icons/paint-bucket";
import { SearchIcon } from "@/lib/okui/icons/search";
import { StarIcon } from "@/lib/okui/icons/star";
import { ZapIcon } from "@/lib/okui/icons/zap";

import type { Category } from "../../_lib/content";
import { localePath, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { INSTALL_COMMAND } from "../../_lib/site";
import { IntentLink as Link } from "../layout/intent-link";
import { openSearch } from "../layout/search";
import { Icon } from "../site-icon";
import { useHomeLang, type HomeLang } from "./home-lang";
import { FeaturedSpecimen, type SpecimenId } from "./specimens";
import { WorksWith } from "./works-with";

const LazyExtraSpecimen = dynamic(
  () => import("./specimens-catalog").then((m) => m.ExtraSpecimen),
  {
    ssr: false,
    loading: () => (
      <div className="sp-surface sp-stack-sm" aria-hidden="true">
        <span className="sp-skel-line sp-w-45" />
        <span className="sp-skel-line" />
        <span className="sp-skel-line sp-w-70" />
      </div>
    ),
  },
);

export type ShowcaseItem = {
  id: string;
  /** Locale-free path, e.g. "/docs/components/chat". */
  path: string;
  item: string;
  category: Category;
  specimen?: SpecimenId;
  title: Record<HomeLang, string>;
  description: Record<HomeLang, string>;
};

export type ShowcaseCategory = {
  id: Category;
  count: number;
};

const ICON_SAMPLE = [
  AppsIcon,
  CalendarIcon,
  CommandIcon,
  BellIcon,
  LockIcon,
  StarIcon,
  GlobeIcon,
  ZapIcon,
] as const;

const SWATCHES = [
  "var(--foreground)",
  "var(--primary)",
  "var(--success)",
  "var(--info)",
  "var(--warning)",
  "var(--destructive)",
] as const;

/** The showcase gallery, category filter bar, ecosystem bento and directory below the home hero. */
export function HomeShowcase({
  locale,
  items,
  categories,
  componentCount,
  iconCount,
}: {
  locale: Locale;
  items: ShowcaseItem[];
  categories: ShowcaseCategory[];
  componentCount: number;
  iconCount: number;
}) {
  const { lang, dir } = useHomeLang(locale);
  const site = siteMessages[lang];
  const h = site.home;

  const [view, setView] = useState<"featured" | "all">("featured");
  const [category, setCategory] = useState<Category | "all">("all");
  const stripRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(() => {
    const byCategory = category === "all" ? items : items.filter((it) => it.category === category);
    if (view === "featured" && category === "all") {
      return byCategory.filter((it) => it.specimen !== undefined);
    }
    return byCategory;
  }, [items, view, category]);

  const scrollCategories = () => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.6));
    el.scrollBy({ left: dir === "rtl" ? -step : step, behavior: "smooth" });
  };

  return (
    <div className="home-body" dir={dir} lang={lang}>
      {/* ---------- Filter & Category Bar ---------- */}
      <div className="home-toolbar">
        <div className="home-view-group" role="group" aria-label={h.viewLabel}>
          <button
            type="button"
            className="home-pill ok-focus-ring"
            aria-pressed={view === "featured" && category === "all"}
            onClick={() => {
              setView("featured");
              setCategory("all");
            }}
          >
            {h.featured}
          </button>
          <button
            type="button"
            className="home-pill ok-focus-ring"
            aria-pressed={view === "all" && category === "all"}
            onClick={() => {
              setView("all");
              setCategory("all");
            }}
          >
            <span>{h.all}</span>
            <span className="home-pill-count">{componentCount}</span>
          </button>
        </div>

        <div className="home-cats-wrap">
          <div ref={stripRef} className="home-cats" role="group" aria-label={h.categoriesLabel}>
            <button
              type="button"
              className="home-cat ok-focus-ring"
              aria-pressed={category === "all"}
              onClick={() => setCategory("all")}
            >
              {h.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="home-cat ok-focus-ring"
                aria-pressed={category === cat.id}
                onClick={() => setCategory(cat.id)}
              >
                {site.categories[cat.id]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="home-cats-next ok-focus-ring"
            aria-label={h.scrollEnd}
            onClick={scrollCategories}
          >
            <Icon icon={ChevronRightIcon} size={14} />
          </button>
        </div>

        <button
          type="button"
          className="home-search-pill ok-focus-ring ok-press"
          onClick={openSearch}
        >
          <Icon icon={SearchIcon} size={15} />
          <span>{site.search}</span>
        </button>
      </div>

      {/* ---------- Component Showcase Grid ---------- */}
      <section className="home-showcase" aria-label={siteMessages[locale].studio.label}>
        <div className="home-grid">
          {visible.map((entry) => {
            const href = localePath(lang, entry.path);
            const title = entry.title[lang];
            const catLabel = site.categories[entry.category];
            return (
              <article key={entry.id} className="home-card">
                <div className="home-card-frame">
                  <div className="home-card-stage">
                    {entry.specimen ? (
                      <FeaturedSpecimen id={entry.specimen} lang={lang} />
                    ) : (
                      <LazyExtraSpecimen
                        item={entry.item}
                        lang={lang}
                        title={title}
                        description={entry.description[lang]}
                      />
                    )}
                  </div>
                  <CopyChip
                    item={entry.item}
                    label={h.copyItem.replace("{name}", title)}
                    copiedLabel={site.studio.copied}
                  />
                </div>
                <div className="home-card-meta">
                  <Link href={href} className="home-card-title ok-focus-ring">
                    {title}
                  </Link>
                  <span className="home-card-cat">{catLabel}</span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="home-grid-actions">
          {view === "featured" && category === "all" ? (
            <button
              type="button"
              className="home-more-btn ok-focus-ring ok-press"
              onClick={() => setView("all")}
            >
              {h.showAll.replace("{count}", String(componentCount))}
            </button>
          ) : null}
          <Link
            href={localePath(lang, "/docs/components")}
            className="home-browse-link ok-focus-ring ok-press"
          >
            <span>{site.browseComponents.replace("{count}", String(componentCount))}</span>
            <Icon icon={ChevronRightIcon} size={16} />
          </Link>
        </div>
      </section>

      {/* ---------- Ecosystem Bento ---------- */}
      <section className="home-eco" aria-label={h.ecosystemLabel}>
        <article className="home-eco-card">
          <div className="home-eco-visual home-eco-swatches" aria-hidden="true">
            {SWATCHES.map((bg) => (
              <span key={bg} className="home-swatch" style={{ background: bg }} />
            ))}
          </div>
          <div className="home-eco-copy">
            <h2 className="home-eco-title ok-text">
              <Icon icon={PaintBucketIcon} size={18} />
              <span>{h.ecosystem.themesTitle}</span>
            </h2>
            <p className="home-eco-body ok-text">{h.ecosystem.themesBody}</p>
            <Link href={localePath(lang, "/create")} className="home-eco-link ok-focus-ring">
              <span>{h.ecosystem.themesCta}</span>
              <Icon icon={ChevronRightIcon} size={14} />
            </Link>
          </div>
        </article>

        <article className="home-eco-card">
          <div className="home-eco-visual home-eco-icons" aria-hidden="true">
            {ICON_SAMPLE.map((icon, idx) => (
              <span key={idx} className="home-eco-icon-cell">
                <Icon icon={icon} size={18} />
              </span>
            ))}
          </div>
          <div className="home-eco-copy">
            <h2 className="home-eco-title ok-text">
              <Icon icon={AppsIcon} size={18} />
              <span>
                {h.ecosystem.iconsTitle.replace("{count}", iconCount.toLocaleString("en-US"))}
              </span>
            </h2>
            <p className="home-eco-body ok-text">{h.ecosystem.iconsBody}</p>
            <Link href={localePath(lang, "/icons")} className="home-eco-link ok-focus-ring">
              <span>{h.ecosystem.iconsCta}</span>
              <Icon icon={ChevronRightIcon} size={14} />
            </Link>
          </div>
        </article>

        <article className="home-eco-card">
          <div className="home-eco-visual home-eco-rtl" aria-hidden="true">
            <div className="home-rtl-row" dir="ltr" lang="en">
              <span className="home-rtl-tag">LTR</span>
              <span className="home-rtl-sample">Save changes</span>
              <span className="home-rtl-btn">Confirm</span>
            </div>
            <div className="home-rtl-row" dir="rtl" lang="ar">
              <span className="home-rtl-tag">RTL</span>
              <span className="home-rtl-sample">حفظ التغييرات</span>
              <span className="home-rtl-btn">تأكيد</span>
            </div>
          </div>
          <div className="home-eco-copy">
            <h2 className="home-eco-title ok-text">
              <Icon icon={LayersIcon} size={18} />
              <span>{h.ecosystem.rtlTitle}</span>
            </h2>
            <p className="home-eco-body ok-text">{h.ecosystem.rtlBody}</p>
            <Link
              href={localePath(lang, "/docs/foundation/language")}
              className="home-eco-link ok-focus-ring"
            >
              <span>{h.ecosystem.rtlCta}</span>
              <Icon icon={ChevronRightIcon} size={14} />
            </Link>
          </div>
        </article>
      </section>

      {/* ---------- Guarantees & Stack Strip ---------- */}
      <div className="home-proof">
        <ul className="hero-checks">
          {site.heroChecks.map((check) => (
            <li key={check}>
              <Icon icon={CheckIcon} size={15} />
              <span>{check}</span>
            </li>
          ))}
        </ul>
        <WorksWith label={site.worksWith} />
      </div>
    </div>
  );
}

function CopyChip({
  item,
  label,
  copiedLabel,
}: {
  item: string;
  label: string;
  copiedLabel: string;
}) {
  const [done, setDone] = useState(false);
  const command = `${INSTALL_COMMAND} @okui/${item}`;

  const copy = () => {
    void navigator.clipboard.writeText(command).then(() => {
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    });
  };

  return (
    <button
      type="button"
      className="home-card-copy ok-focus-ring ok-press"
      title={command}
      data-copied={done ? "" : undefined}
      onClick={copy}
    >
      <Icon icon={done ? CheckIcon : CopyIcon} size={13} />
      {done ? null : <span className="sr-only">{label} </span>}
      <span dir="ltr">{done ? copiedLabel : `@okui/${item}`}</span>
    </button>
  );
}
