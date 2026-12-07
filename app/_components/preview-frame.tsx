// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type ReactNode } from "react";

import { DIRECTION, type Locale } from "../_lib/locale";
import { siteMessages, type SiteMessages } from "../_lib/messages";
import type { Theme } from "../_lib/theme";
import { usePageTheme } from "../_lib/use-theme";

type Dir = "ltr" | "rtl";
type Shape = "sharp" | "rounded" | "pill";

function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex items-center gap-2">
      <legend className="sr-only">{legend}</legend>
      <span aria-hidden="true" className="text-sm text-muted-foreground">
        {legend}
      </span>
      <div className="flex gap-1 rounded-(--ok-radius-control) border border-border p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="ok-press has-checked:bg-accent has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring cursor-pointer rounded-(--ok-radius-control) px-2.5 py-1 text-sm"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Direction, theme and shape apply to the preview container only, never to the page.
export function PreviewFrame({
  locale,
  name,
  children,
}: {
  locale: Locale;
  name: string;
  children: ReactNode;
}) {
  const m: SiteMessages = siteMessages[locale];
  const pageTheme = usePageTheme();
  const [dir, setDir] = useState<Dir>(DIRECTION[locale]);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [shape, setShape] = useState<Shape>("rounded");
  const effectiveTheme = theme ?? pageTheme;

  return (
    <div className="overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div
        role="group"
        aria-label={m.previewControls}
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border bg-muted p-2.5"
      >
        <Choice
          legend={m.direction}
          name={`${name}-dir`}
          value={dir}
          onChange={setDir}
          options={[
            { value: "ltr", label: m.ltr },
            { value: "rtl", label: m.rtl },
          ]}
        />
        <Choice
          legend={m.theme}
          name={`${name}-theme`}
          value={effectiveTheme}
          onChange={setTheme}
          options={[
            { value: "light", label: m.light },
            { value: "dark", label: m.dark },
          ]}
        />
        <Choice
          legend={m.shape}
          name={`${name}-shape`}
          value={shape}
          onChange={setShape}
          options={[
            { value: "sharp", label: m.sharp },
            { value: "rounded", label: m.rounded },
            { value: "pill", label: m.pill },
          ]}
        />
      </div>
      <div
        data-testid="preview"
        dir={dir}
        data-ok-shape={shape}
        className={`${effectiveTheme} bg-background p-6 text-foreground`}
      >
        {children}
      </div>
    </div>
  );
}
