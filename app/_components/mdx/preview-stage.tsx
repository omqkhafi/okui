// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type ReactNode } from "react";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import type { Theme } from "../../_lib/theme";
import { usePageTheme } from "../../_lib/use-theme";
import { Tabs } from "../tabs";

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
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice-options">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// The stage of a component page. Direction, theme and shape apply to the stage only, never to the
// page around it. The example arrives rendered, and so does its source for the Code tab.
export function PreviewStage({
  locale,
  name,
  preview,
  code,
  collapsible,
}: {
  locale: Locale;
  name: string;
  preview: ReactNode;
  code: ReactNode;
  /** Whether the Code tab is long enough to need the expand toggle. */
  collapsible: boolean;
}) {
  const m = siteMessages[locale];
  const pageTheme = usePageTheme();
  const [dir, setDir] = useState<Dir>(DIRECTION[locale]);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [shape, setShape] = useState<Shape>("rounded");
  const [expanded, setExpanded] = useState(false);
  const effectiveTheme = theme ?? pageTheme;
  const changed = dir !== DIRECTION[locale] || theme !== null || shape !== "rounded";

  const controls = (
    <div role="group" aria-label={m.previewControls} className="stage-controls">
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
      <button
        type="button"
        className="stage-reset ok-focus-ring ok-press"
        disabled={!changed}
        onClick={() => {
          setDir(DIRECTION[locale]);
          setTheme(null);
          setShape("rounded");
        }}
      >
        {m.reset}
      </button>
    </div>
  );

  return (
    <div className="stage">
      <Tabs
        label={m.preview}
        variant="line"
        trailing={(active) => (active === "preview" ? controls : null)}
        items={[
          {
            id: "preview",
            label: m.preview,
            panel: (
              <div
                data-testid="preview"
                dir={dir}
                data-ok-shape={shape}
                className={`stage-canvas ${theme ?? ""}`}
              >
                {preview}
              </div>
            ),
          },
          {
            id: "code",
            label: m.code,
            panel: (
              <div
                className="stage-code"
                data-expanded={expanded ? "" : undefined}
                data-collapsible={collapsible ? "" : undefined}
              >
                {code}
                {collapsible ? (
                  <button
                    type="button"
                    className="stage-expand ok-focus-ring"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((value) => !value)}
                  >
                    {expanded ? m.collapseCode : m.expandCode}
                  </button>
                ) : null}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
