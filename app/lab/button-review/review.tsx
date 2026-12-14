// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type CSSProperties } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Segmented } from "@/components/okui/segmented";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { AddIcon } from "@/lib/okui/icons/add";

import { PreviewThemeStyle } from "../../_components/layout/preview-theme-style";
import { LazyExample } from "../../_components/mdx/lazy-example";
import { siteMessages } from "../../_lib/messages";
import {
  DEFAULT_RADIUS,
  RADII,
  RADIUS_REM,
  hasCustomColors,
  setPreviewSettings,
  usePreviewSettings,
} from "../../_lib/preview-settings";
import { setPageTheme, usePageTheme } from "../../_lib/use-theme";

export type Title = { en: string; ar: string };
export type Section = { id: string; title: Title; names: string[] };

// The page's own words. Variant and size names are prop values, so they stay as they are written.
const WORDS = {
  en: {
    title: "Button review",
    language: "Language",
    background: "Background",
    page: "Page",
    surface: "Surface",
    jump: "Jump to",
    stretch: "Stretch",
    off: "Off",
    on: "On",
    matrix: "Matrix",
    every: "Every variant and size",
    button: "Button",
    icon: "icon",
    disabled: "disabled",
    add: "Add",
    states: "Rest, hover and press",
    rest: "Rest",
    hover: "Hover",
    pressed: "Pressed",
  },
  ar: {
    title: "مراجعة الزر",
    language: "اللغة",
    background: "الخلفية",
    page: "الصفحة",
    surface: "السطح",
    jump: "انتقل إلى",
    stretch: "التمديد",
    off: "إيقاف",
    on: "تشغيل",
    matrix: "المصفوفة",
    every: "كل الأنماط والأحجام",
    // A longer word than "button", so a fill and its padding can be judged.
    button: "متابعة",
    icon: "أيقونة",
    disabled: "معطّل",
    add: "إضافة",
    states: "العادي والتمرير والضغط",
    rest: "عادي",
    hover: "تمرير",
    pressed: "ضغط",
  },
};

const VARIANTS = ["default", "destructive", "secondary", "ghost", "link"] as const;
const SIZES = ["xs", "sm", "default", "lg", "xl", "2xl"] as const;

function Matrix({
  surface,
  locale,
  stretch,
}: {
  surface: boolean;
  locale: "en" | "ar";
  stretch: boolean;
}) {
  const words = WORDS[locale];
  return (
    <div
      className={`overflow-x-auto rounded-(--ok-radius-surface) p-6 ${surface ? "bg-card" : ""}`}
    >
      <div className="grid w-max grid-cols-[repeat(9,auto)] items-center justify-items-start gap-4">
        {["", ...SIZES, words.icon, words.disabled].map((heading) => (
          <span key={heading || "variant"} className="text-xs text-muted-foreground">
            {heading}
          </span>
        ))}
        {VARIANTS.map((variant) => (
          <div key={variant} className="contents">
            <span className="text-xs text-muted-foreground">{variant}</span>
            {SIZES.map((size) => (
              <Button key={size} variant={variant} size={size} stretch={stretch}>
                {words.button}
              </Button>
            ))}
            <Button variant={variant} size="icon" aria-label={`${words.add}, ${variant}`}>
              <Icon icon={AddIcon} />
            </Button>
            <Button variant={variant} stretch={stretch} disabled>
              {words.button}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

// The three states held still side by side, painted with the tokens the live ones use, so they can
// be compared without a pointer. The link variant has no wash. The buttons are inert.
const HELD = {
  rest: "",
  hover: "[background-image:linear-gradient(var(--ok-hover-overlay),var(--ok-hover-overlay))]",
  pressed:
    "[background-image:linear-gradient(var(--ok-press-overlay),var(--ok-press-overlay))] scale-(--ok-press-scale)",
};

function States({ surface, locale }: { surface: boolean; locale: "en" | "ar" }) {
  const words = WORDS[locale];
  const states = ["rest", "hover", "pressed"] as const;
  return (
    <div
      className={`overflow-x-auto rounded-(--ok-radius-surface) p-6 ${surface ? "bg-card" : ""}`}
    >
      <div
        inert
        className="grid w-max grid-cols-[repeat(4,auto)] items-center justify-items-start gap-x-8 gap-y-4"
      >
        {["", ...states.map((state) => words[state])].map((heading) => (
          <span key={heading || "variant"} className="text-xs text-muted-foreground">
            {heading}
          </span>
        ))}
        {VARIANTS.filter((variant) => variant !== "link").map((variant) => (
          <div key={variant} className="contents">
            <span className="text-xs text-muted-foreground">{variant}</span>
            {states.map((state) => (
              <Button key={state} variant={variant} size="xl" className={HELD[state]}>
                {words.button}
              </Button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// One setting of the page: its name over a row of choices.
function Setting<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={`setting-${id}`} className="text-xs text-muted-foreground">
        {label}
      </span>
      <Segmented<T>
        size="sm"
        aria-labelledby={`setting-${id}`}
        value={value}
        options={options}
        onValueChange={(next) => next === null || onChange(next)}
      />
    </div>
  );
}

// Every Button component on one page, for review: the variants by size, then each example of the
// docs. Theme and language switch the whole page, popups included.
export function Review({ sections }: { sections: Section[] }) {
  const [arabic, setArabic] = useState(false);
  const [surface, setSurface] = useState(true);
  const [stretch, setStretch] = useState(false);
  // Shape, radius, colors, color mode and direction are the Preview settings: the same store, so
  // they behave, persist and follow the reader exactly as they do on the site.
  const settings = usePreviewSettings();
  const pageTheme = usePageTheme();
  const locale = arabic ? "ar" : "en";
  const m = siteMessages[locale];
  const words = WORDS[locale];
  const switchLanguage = (language: "en" | "ar") => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    setArabic(language === "ar");
  };
  return (
    <div
      data-pv="shape colors radius scope dir mode"
      suppressHydrationWarning
      className={`min-h-screen bg-background text-foreground ${settings.theme ?? ""}`}
      dir={settings.dir ?? undefined}
      data-ok-shape={settings.shape}
      data-ok-colors={hasCustomColors(settings) ? "" : undefined}
      data-ok-scope={hasCustomColors(settings) ? "" : undefined}
      style={
        settings.radius === DEFAULT_RADIUS
          ? undefined
          : ({ "--ok-radius": `${RADIUS_REM[settings.radius]}rem` } as CSSProperties)
      }
    >
      <PreviewThemeStyle />
      <MessagesProvider lang={locale}>
        <main className="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-10">
          <header className="flex flex-col gap-4">
            <h1 className="text-2xl font-semibold">{words.title}</h1>
            {/* The settings of the page, apart from the buttons under review. */}
            <FieldLookProvider variant="soft" depth={false}>
              <div className="flex flex-col gap-4 rounded-(--ok-radius-surface) bg-card p-4">
                <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
                  <Setting
                    id="theme"
                    label={m.theme}
                    value={pageTheme}
                    options={[
                      { value: "light", label: m.light },
                      { value: "dark", label: m.dark },
                    ]}
                    onChange={setPageTheme}
                  />
                  <Setting
                    id="language"
                    label={words.language}
                    value={locale}
                    options={[
                      { value: "en", label: "English" },
                      { value: "ar", label: "العربية" },
                    ]}
                    onChange={switchLanguage}
                  />
                  <Setting
                    id="background"
                    label={words.background}
                    value={surface ? "surface" : "page"}
                    options={[
                      { value: "page", label: words.page },
                      { value: "surface", label: words.surface },
                    ]}
                    onChange={(value) => setSurface(value === "surface")}
                  />
                  <Setting
                    id="stretch"
                    label={words.stretch}
                    value={stretch ? "on" : "off"}
                    options={[
                      { value: "off", label: words.off },
                      { value: "on", label: words.on },
                    ]}
                    onChange={(value) => setStretch(value === "on")}
                  />
                </div>
                <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
                  <Setting
                    id="shape"
                    label={m.shape}
                    value={settings.shape}
                    options={(["sharp", "rounded"] as const).map((shape) => ({
                      value: shape,
                      label: m[shape],
                    }))}
                    onChange={(shape) => setPreviewSettings({ shape })}
                  />
                  {settings.shape === "sharp" ? null : (
                    <Setting
                      id="radius"
                      label={m.radius}
                      value={settings.radius}
                      options={RADII.map((radius) => ({ value: radius, label: m.radii[radius] }))}
                      onChange={(radius) => setPreviewSettings({ radius })}
                    />
                  )}
                </div>
              </div>
            </FieldLookProvider>
            <nav aria-label={words.jump} className="flex flex-wrap items-center gap-x-1 gap-y-1">
              <span className="me-2 text-xs text-muted-foreground">{words.jump}</span>
              {[
                { id: "states", title: { en: WORDS.en.states, ar: WORDS.ar.states } },
                { id: "matrix", title: { en: WORDS.en.matrix, ar: WORDS.ar.matrix } },
                ...sections,
              ].map((section) => (
                <Button
                  key={section.id}
                  variant="link"
                  size="sm"
                  render={<a href={`#${section.id}`} />}
                >
                  {section.title[locale]}
                </Button>
              ))}
            </nav>
          </header>

          <section id="states" className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">{words.states}</h2>
            <States surface={surface} locale={locale} />
          </section>

          <section id="matrix" className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">{words.every}</h2>
            <Matrix surface={surface} locale={locale} stretch={stretch} />
          </section>

          {sections.map((section) => (
            <section key={section.id} id={section.id} className="flex flex-col gap-4">
              <h2 className="text-lg font-semibold">{section.title[locale]}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {section.names.map((name) => (
                  <figure
                    key={name}
                    className={`flex min-w-0 flex-col gap-3 rounded-(--ok-radius-surface) p-4 ${surface ? "bg-card" : ""}`}
                  >
                    <figcaption dir="ltr" className="font-mono text-xs text-muted-foreground">
                      {name}
                    </figcaption>
                    <div className="flex min-h-24 items-center justify-center">
                      <LazyExample name={name} locale={locale} />
                    </div>
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </main>
      </MessagesProvider>
    </div>
  );
}
