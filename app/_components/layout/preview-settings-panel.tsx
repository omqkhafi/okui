// SPDX-License-Identifier: Apache-2.0
"use client";

import { useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/okui/button";
import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectTrigger,
} from "@/components/okui/select";
import type { IconData } from "@/lib/okui/icon-render";
import { AlignLeftIcon } from "@/lib/okui/icons/align-left";
import { AlignRightIcon } from "@/lib/okui/icons/align-right";
import { BookmarkAddIcon } from "@/lib/okui/icons/bookmark-add";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { ColorWheelIcon } from "@/lib/okui/icons/color-wheel";
import { FocusIcon } from "@/lib/okui/icons/focus";
import { LayersIcon } from "@/lib/okui/icons/layers";
import { LayoutDashboardIcon } from "@/lib/okui/icons/layout-dashboard";
import { MonitorIcon } from "@/lib/okui/icons/monitor";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { ShuffleIcon } from "@/lib/okui/icons/shuffle";
import { SquareIcon } from "@/lib/okui/icons/square";
import { SunIcon } from "@/lib/okui/icons/sun";
import { TextCursorIcon } from "@/lib/okui/icons/text-cursor";
import { ZapIcon } from "@/lib/okui/icons/zap";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { TAILWIND_COLORS } from "../../_lib/tailwind-colors";
import { ACCENT_HEX, BASE_HEX, PREVIEW_ACCENTS, PREVIEW_BASES } from "../../_lib/preview-colors";
import {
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
  isDefaultSettings,
  resetPreviewSettings,
  setPreviewSettings,
  usePreviewSettings,
  type FieldVariant,
  type PreviewAccent,
  type PreviewBase,
  type Shape,
  depthOf,
} from "../../_lib/preview-settings";

import { encodePreset } from "../../_lib/preset-code";
import { PresetsSection } from "./presets-section";
import { SoundVolume } from "./sound-volume";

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
  collapsed,
}: {
  collapsed?: boolean;
  legend: string;
  icon: IconData;
  name: string;
  value: T;
  options: { value: T; label: string; glyph: ReactNode }[];
  onChange: (value: T) => void;
}) {
  const group = (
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
  // A collapsible group stays mounted, so its choice and its place survive; `inert` takes it out
  // of the tab order and the accessibility tree while it is folded.
  return collapsed === undefined ? (
    group
  ) : (
    <div className="setting-fold" data-collapsed={collapsed || undefined} inert={collapsed}>
      <div className="setting-fold-inner">{group}</div>
    </div>
  );
}

const shapeGlyph = (shape: Shape) => (
  <i className="glyph-shape" data-shape={shape} aria-hidden="true" />
);
const fieldGlyph = (variant: FieldVariant, ring = false, depth = false) => (
  <i
    className="glyph-field"
    data-variant={variant}
    data-ring={ring || undefined}
    data-depth={depth || undefined}
    aria-hidden="true"
  />
);
const iconGlyph = (icon: IconData) => <Icon icon={icon} className="size-5" />;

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

// Shuffle keeps the stored radius while the Sharp shape hides it, so nothing changes that the
// reader cannot see or undo; the radius returns with the shape they pick next.
function shuffleLook(): Partial<PresetSettings> {
  const look = shuffled();
  if (look.shape !== "sharp") return look;
  const { radius: _hidden, ...rest } = look;
  return rest;
}

// ---- The panel ------------------------------------------------------------------------------

// The body and the footer of the settings sheet. It loads the first time the sheet opens: the
// select, the input and the buttons are not part of the page's own code.
export default function PreviewSettingsPanel({
  locale,
  actions,
}: {
  locale: Locale;
  /** The row under the sheet's header the action group (Shuffle, Save preset, Reset) is drawn into. */
  actions: HTMLElement | null;
}) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const presets = usePresets();
  const dir = settings.dir ?? DIRECTION[locale];
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const nameId = useId();
  // The preset just saved, with its code and the command that applies it: shown until dismissed.
  const [saved, setSaved] = useState<{ name: string; code: string } | null>(null);

  const bases = PREVIEW_BASES.map((value) => ({ value, label: capital(value) }));
  const accents = [
    { value: SAME, label: m.previewAccentSame },
    ...PREVIEW_ACCENTS.map((value) => ({ value, label: capital(value) })),
  ];
  const apply = (look: Partial<PresetSettings>) => setPreviewSettings(look);
  const codeOf = (look: PresetSettings) => encodePreset(look);

  return (
    <>
      <div className="settings-body">
        {naming ? (
          <form
            className="preset-form"
            onSubmit={(event) => {
              event.preventDefault();
              const label = name.trim() || `${m.presetDefault} ${presets.length + 1}`;
              const look = presetOf(settings);
              savePreset(label, look);
              setSaved({ name: label, code: codeOf(look) });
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
              <Icon icon={CheckIcon} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={m.presetCancel}
              onClick={() => setNaming(false)}
            >
              <Icon icon={CloseIcon} />
            </Button>
          </form>
        ) : null}
        {naming && presets.length >= MAX_PRESETS ? (
          <p className="settings-note">{m.presetsFull}</p>
        ) : null}
        <PresetsSection
          locale={locale}
          settings={settings}
          saved={saved}
          onCloseSaved={() => setSaved(null)}
        />

        <Cards<FieldVariant>
          legend={m.variant}
          icon={TextCursorIcon}
          name="settings-variant"
          value={settings.variant}
          onChange={(variant) => setPreviewSettings({ variant })}
          options={FIELD_VARIANTS.map((variant) => ({
            value: variant,
            label: m.variants[variant],
            glyph: fieldGlyph(variant),
          }))}
        />
        <p className="settings-note">
          {FIELD_VARIANTS.map((variant) => (
            <span key={variant} className="block">
              {m.variantNotes[variant]}
            </span>
          ))}
        </p>

        <Cards<"on" | "off">
          legend={m.depth}
          icon={LayersIcon}
          name="settings-depth"
          value={depthOf(settings.variant, settings.depth) ? "on" : "off"}
          // The variant's own depth is not stored, so it keeps following the variant.
          onChange={(value) =>
            setPreviewSettings({
              depth: (value === "on") === depthOf(settings.variant, null) ? null : value === "on",
            })
          }
          options={[
            { value: "off", label: m.depthOff, glyph: fieldGlyph("soft") },
            { value: "on", label: m.depthOn, glyph: fieldGlyph("soft", false, true) },
          ]}
        />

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

        <Cards
          collapsed={settings.shape === "sharp"}
          legend={m.radius}
          icon={LayoutDashboardIcon}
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

        <Cards<"on" | "off">
          legend={m.focusRing}
          icon={FocusIcon}
          name="settings-ring"
          value={settings.ring ? "on" : "off"}
          onChange={(value) => setPreviewSettings({ ring: value === "on" })}
          options={[
            { value: "off", label: m.ringOff, glyph: fieldGlyph("outline") },
            { value: "on", label: m.ringOn, glyph: fieldGlyph("outline", true) },
          ]}
        />

        <fieldset className="setting">
          <legend>
            <Icon icon={ColorWheelIcon} className="size-3.5" />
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
          legend={m.colorMode}
          icon={SunIcon}
          name="settings-theme"
          value={settings.theme ?? "auto"}
          onChange={(value) => setPreviewSettings({ theme: value === "auto" ? null : value })}
          options={[
            { value: "auto", label: m.auto, glyph: iconGlyph(MonitorIcon) },
            { value: "light", label: m.light, glyph: iconGlyph(SunIcon) },
            { value: "dark", label: m.dark, glyph: iconGlyph(MoonIcon) },
          ]}
        />

        <Cards
          legend={m.direction}
          icon={AlignLeftIcon}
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
            { value: "ltr", label: m.ltr, glyph: iconGlyph(AlignLeftIcon) },
            { value: "rtl", label: m.rtl, glyph: iconGlyph(AlignRightIcon) },
          ]}
        />

        <SoundVolume locale={locale} />
      </div>
      {actions
        ? createPortal(
            <fieldset className="setting">
              <legend>
                <Icon icon={ZapIcon} className="size-3.5" />
                {m.settingsActions}
              </legend>
              <ExpandingButtonGroup
                aria-label={m.previewControls}
                variant="ghost"
                defaultExpanded={null}
                spacing={0}
                items={[
                  {
                    id: "shuffle",
                    label: m.shuffle,
                    icon: <Icon icon={ShuffleIcon} />,
                    onSelect: () => apply(shuffleLook()),
                  },
                  {
                    id: "save",
                    label: m.savePreset,
                    icon: <Icon icon={BookmarkAddIcon} />,
                    onSelect: () => setNaming(true),
                  },
                  {
                    id: "reset",
                    label: m.reset,
                    icon: <Icon icon={RefreshIcon} />,
                    disabled: isDefaultSettings(settings),
                    onSelect: resetPreviewSettings,
                  },
                ]}
              />
            </fieldset>,
            actions,
          )
        : null}
    </>
  );
}
