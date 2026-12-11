// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  BookmarkAdd01Icon,
  Cancel01Icon,
  ColorsIcon,
  ComputerIcon,
  FocusPointIcon,
  InputCursorTextIcon,
  Delete02Icon,
  Moon02Icon,
  ShuffleIcon,
  Sun01Icon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  Tick02Icon,
  Layout01Icon,
  SquareIcon,
} from "@hugeicons/core-free-icons";
import { useId, useState, type ReactNode } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectTrigger,
} from "@/components/okui/select";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { TAILWIND_COLORS } from "../../_lib/tailwind-colors";
import { ACCENT_HEX, BASE_HEX, PREVIEW_ACCENTS, PREVIEW_BASES } from "../../_lib/preview-colors";
import {
  deletePreset,
  presetOf,
  savePreset,
  shuffled,
  usePresets,
  MAX_NAME,
  MAX_PRESETS,
  type PresetSettings,
} from "../../_lib/preview-presets";
import {
  FIELD_VARIANTS,
  RADII,
  RADIUS_REM,
  setPreviewSettings,
  usePreviewSettings,
  type FieldVariant,
  type PreviewAccent,
  type PreviewBase,
  type Shape,
} from "../../_lib/preview-settings";

import { SoundVolume } from "./sound-toggle";

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const SAME = "same";

// ---- Pieces ---------------------------------------------------------------------------------

function Dot({ color }: { color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 rounded-full ring-1 ring-foreground/20 ring-inset"
      style={color ? { background: color } : undefined}
    />
  );
}

/** A group of cards, one of which is chosen: a radio group drawn as tiles with a picture each. */
function Cards<T extends string>({
  legend,
  icon,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  icon: Parameters<typeof Icon>[0]["icon"];
  name: string;
  value: T;
  options: { value: T; label: string; glyph: ReactNode }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="setting">
      <legend>
        <Icon icon={icon} className="size-3.5" />
        {legend}
      </legend>
      <div className="opt-grid" style={{ "--cols": options.length } as React.CSSProperties}>
        {options.map((option) => (
          <label key={option.value} className="opt">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="opt-face">
              {option.glyph}
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const shapeGlyph = (shape: Shape) => (
  <i className="glyph-shape" data-shape={shape} aria-hidden="true" />
);
const fieldGlyph = (variant: FieldVariant, ring = false) => (
  <i
    className="glyph-field"
    data-variant={variant}
    data-ring={ring || undefined}
    aria-hidden="true"
  />
);
const iconGlyph = (icon: Parameters<typeof Icon>[0]["icon"]) => (
  <Icon icon={icon} className="size-5" />
);

// The eleven steps of a palette, light to dark: what choosing it gives the examples.
function shades(name: string): string[] {
  return (TAILWIND_COLORS[name] ?? []).map(
    ([lightness, chroma, hue]) => `oklch(${lightness} ${chroma} ${hue})`,
  );
}

/** One color choice: its name, the list to choose from, and the scale it gives, as a strip. */
function ColorCard({
  label,
  scale,
  children,
}: {
  label: string;
  scale: string[];
  children: ReactNode;
}) {
  return (
    <div className="color-card">
      <span className="color-card-label">
        <Dot color={scale[5]} />
        {label}
      </span>
      {children}
      <div className="shade-strip" aria-hidden="true">
        {scale.map((color, index) => (
          <i key={index} style={{ background: color }} />
        ))}
      </div>
    </div>
  );
}

// ---- The panel ------------------------------------------------------------------------------

// The body and the footer of the settings sheet. It loads the first time the sheet opens: the
// select, the input and the buttons are not part of the page's own code.
export default function PreviewSettingsPanel({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const presets = usePresets();
  const dir = settings.dir ?? DIRECTION[locale];
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const nameId = useId();

  const bases = PREVIEW_BASES.map((value) => ({ value, label: capital(value) }));
  const accents = [
    { value: SAME, label: m.previewAccentSame },
    ...PREVIEW_ACCENTS.map((value) => ({ value, label: capital(value) })),
  ];
  const apply = (look: Partial<PresetSettings>) => setPreviewSettings(look);

  return (
    <>
      <div className="settings-body">
        {presets.length > 0 ? (
          <fieldset className="setting">
            <legend>
              <Icon icon={BookmarkAdd01Icon} className="size-3.5" />
              {m.presets}
            </legend>
            <ul className="preset-list">
              {presets.map((preset) => (
                <li key={preset.id} className="preset">
                  <button
                    type="button"
                    className="preset-apply ok-focus-ring"
                    aria-label={m.presetApply.replace("{name}", preset.name)}
                    onClick={() => apply(preset.settings)}
                  >
                    <Dot color={BASE_HEX[preset.settings.base]} />
                    {preset.settings.accent ? (
                      <Dot color={ACCENT_HEX[preset.settings.accent]} />
                    ) : null}
                    <span>{preset.name}</span>
                  </button>
                  <button
                    type="button"
                    className="preset-delete ok-focus-ring"
                    aria-label={m.presetDelete.replace("{name}", preset.name)}
                    onClick={() => deletePreset(preset.id)}
                  >
                    <Icon icon={Delete02Icon} className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
        ) : null}

        <Cards<Shape>
          legend={m.shape}
          icon={SquareIcon}
          name="settings-shape"
          value={settings.shape}
          onChange={(shape) => setPreviewSettings({ shape })}
          options={(["sharp", "rounded", "pill"] as const).map((shape) => ({
            value: shape,
            label: m[shape],
            glyph: shapeGlyph(shape),
          }))}
        />

        {settings.shape === "sharp" ? null : (
          <Cards
            legend={m.radius}
            icon={Layout01Icon}
            name="settings-radius"
            value={settings.radius}
            onChange={(radius) => setPreviewSettings({ radius })}
            options={RADII.map((radius) => ({
              value: radius,
              label: m.radii[radius],
              glyph: (
                <i
                  className="glyph-corner"
                  aria-hidden="true"
                  style={{ "--r": `${RADIUS_REM[radius] * 1.75}rem` } as React.CSSProperties}
                />
              ),
            }))}
          />
        )}

        <Cards<FieldVariant>
          legend={m.variant}
          icon={InputCursorTextIcon}
          name="settings-variant"
          value={settings.variant}
          onChange={(variant) => setPreviewSettings({ variant })}
          options={FIELD_VARIANTS.map((variant) => ({
            value: variant,
            label: m.variants[variant],
            glyph: fieldGlyph(variant),
          }))}
        />

        <Cards<"on" | "off">
          legend={m.focusRing}
          icon={FocusPointIcon}
          name="settings-ring"
          value={settings.ring ? "on" : "off"}
          onChange={(value) => setPreviewSettings({ ring: value === "on" })}
          options={[
            { value: "off", label: m.ringOff, glyph: fieldGlyph("outline") },
            { value: "on", label: m.ringOn, glyph: fieldGlyph("outline", true) },
          ]}
        />

        <Cards
          legend={m.colorMode}
          icon={Sun01Icon}
          name="settings-theme"
          value={settings.theme ?? "auto"}
          onChange={(value) => setPreviewSettings({ theme: value === "auto" ? null : value })}
          options={[
            { value: "auto", label: m.auto, glyph: iconGlyph(ComputerIcon) },
            { value: "light", label: m.light, glyph: iconGlyph(Sun01Icon) },
            { value: "dark", label: m.dark, glyph: iconGlyph(Moon02Icon) },
          ]}
        />

        <fieldset className="setting">
          <legend>
            <Icon icon={ColorsIcon} className="size-3.5" />
            {m.colors}
          </legend>
          <ColorCard label={m.previewBase} scale={shades(settings.base)}>
            <Select
              combobox
              fullWidth
              items={bases}
              value={settings.base}
              placeholder={m.previewBase}
              onValueChange={(value) => value && setPreviewSettings({ base: value as PreviewBase })}
            >
              <SelectTrigger />
              <SelectContent>
                {bases.map((item) => (
                  <SelectItem key={item.value} value={item.value} label={item.label}>
                    <SelectItemIcon>
                      <Dot color={BASE_HEX[item.value]} />
                    </SelectItemIcon>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </ColorCard>
          <ColorCard label={m.previewAccent} scale={shades(settings.accent ?? settings.base)}>
            <Select
              combobox
              fullWidth
              items={accents}
              value={settings.accent ?? SAME}
              placeholder={m.previewAccent}
              onValueChange={(value) =>
                setPreviewSettings({
                  accent: value && value !== SAME ? (value as PreviewAccent) : null,
                })
              }
            >
              <SelectTrigger />
              <SelectContent>
                {accents.map((item) => (
                  <SelectItem key={item.value} value={item.value} label={item.label}>
                    <SelectItemIcon>
                      <Dot
                        color={
                          item.value === SAME
                            ? BASE_HEX[settings.base]
                            : ACCENT_HEX[item.value as PreviewAccent]
                        }
                      />
                    </SelectItemIcon>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </ColorCard>
        </fieldset>

        <Cards
          legend={m.direction}
          icon={TextAlignLeftIcon}
          name="settings-dir"
          value={dir}
          onChange={(value) =>
            setPreviewSettings(
              value === DIRECTION[locale]
                ? { dir: null, dirLocale: null }
                : { dir: value, dirLocale: locale },
            )
          }
          options={[
            { value: "ltr", label: m.ltr, glyph: iconGlyph(TextAlignLeftIcon) },
            { value: "rtl", label: m.rtl, glyph: iconGlyph(TextAlignRightIcon) },
          ]}
        />

        <SoundVolume locale={locale} />
      </div>

      <div className="settings-foot">
        {naming ? (
          <form
            className="preset-form"
            onSubmit={(event) => {
              event.preventDefault();
              savePreset(name || `${m.presetDefault} ${presets.length + 1}`, presetOf(settings));
              setNaming(false);
              setName("");
            }}
          >
            <Input
              id={nameId}
              fullWidth
              autoFocus
              maxLength={MAX_NAME}
              aria-label={m.presetName}
              placeholder={`${m.presetDefault} ${presets.length + 1}`}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Button type="submit" size="icon" aria-label={m.presetSave}>
              <Icon icon={Tick02Icon} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={m.presetCancel}
              onClick={() => setNaming(false)}
            >
              <Icon icon={Cancel01Icon} />
            </Button>
          </form>
        ) : null}
        {naming && presets.length >= MAX_PRESETS ? (
          <p className="settings-note">{m.presetsFull}</p>
        ) : null}
        <div className="settings-actions">
          <Button type="button" variant="outline" onClick={() => apply(shuffled())}>
            <Icon icon={ShuffleIcon} data-icon="inline-start" />
            {m.shuffle}
          </Button>
          <Button type="button" onClick={() => setNaming(true)} aria-expanded={naming}>
            <Icon icon={BookmarkAdd01Icon} data-icon="inline-start" />
            {m.savePreset}
          </Button>
        </div>
      </div>
    </>
  );
}
