// SPDX-License-Identifier: Apache-2.0
"use client";

import { useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/okui/button";
import { Toolbar, ToolbarButton } from "@/components/okui/toolbar";
import { Icon } from "../site-icon";
import { Input } from "@/components/okui/input";
import { Segmented } from "@/components/okui/segmented";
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
import { LayoutDashboardIcon } from "@/lib/okui/icons/layout-dashboard";
import { MonitorIcon } from "@/lib/okui/icons/monitor";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { ShuffleIcon } from "@/lib/okui/icons/shuffle";
import { SquareIcon } from "@/lib/okui/icons/square";
import { SunIcon } from "@/lib/okui/icons/sun";
import { TextCursorIcon } from "@/lib/okui/icons/text-cursor";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { SHAPES } from "../../_lib/preview-options";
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
  DEFAULT_RADIUS,
  DEFAULT_SETTINGS,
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
  type Radius,
  type Shape,
} from "../../_lib/preview-settings";

import { encodePreset } from "../../_lib/preset-code";
import { cornerGlyph, fieldGlyph, shapeGlyph } from "../create/glyphs";
import { PresetsSection } from "./presets-section";
import { SoundVolume } from "./sound-volume";

const capital = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);
const SAME = "same";

/** A message with `{name}` slots filled in. */
function fill(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function Dot({ color }: { color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 rounded-full ring-1 ring-foreground/20 ring-inset"
      style={color ? { background: color } : undefined}
    />
  );
}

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

/**
 * One part of the sheet: a quiet row with the icon and the name of the choice, and at its end a
 * button that puts the choice back as it was, which is only there while it differs.
 */
function Group({
  id,
  title,
  icon,
  changed,
  onReset,
  resetLabel,
  children,
}: {
  id: string;
  title: string;
  icon: IconData;
  changed: boolean;
  onReset: () => void;
  resetLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="cp-group" aria-labelledby={id}>
      <div className="cp-label">
        <h3 id={id}>
          <Icon icon={icon} size={14} />
          {title}
        </h3>
        {changed ? (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={resetLabel}
            title={resetLabel}
            onClick={onReset}
          >
            <Icon icon={RefreshIcon} size={12} />
          </Button>
        ) : null}
      </div>
      {children}
    </section>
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

// The body and the footer of the settings sheet. It loads the first time the sheet opens: the
// select, the input and the buttons are not part of the page's own code.
export default function PreviewSettingsPanel({
  locale,
  actions,
}: {
  locale: Locale;
  /** The row in the sheet's header the action group (Shuffle, Save preset, Reset) is drawn into. */
  actions: HTMLElement | null;
}) {
  const m = siteMessages[locale];
  const settings = usePreviewSettings();
  const presets = usePresets();
  const dir = settings.dir ?? DIRECTION[locale];
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const nameId = useId();
  const ids = useId();
  const id = (key: string) => `${ids}-${key}`;
  const named = (key: string) => ({ "aria-labelledby": id(key) });
  const reset = (title: string) => fill(m.resetGroup, { name: title });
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
      <div className="cp-scroll">
        <div className="cp-body">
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
                variant="secondary"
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

          <Group
            id={id("variant")}
            title={m.variant}
            icon={TextCursorIcon}
            changed={settings.variant !== DEFAULT_SETTINGS.variant}
            onReset={() => setPreviewSettings({ variant: DEFAULT_SETTINGS.variant })}
            resetLabel={reset(m.variant)}
          >
            <Segmented
              size="sm"
              fullWidth
              {...named("variant")}
              value={settings.variant}
              onValueChange={(next) =>
                next && setPreviewSettings({ variant: next as FieldVariant })
              }
              options={FIELD_VARIANTS.map((variant) => ({
                value: variant,
                label: (
                  <>
                    {fieldGlyph(variant)}
                    {m.variants[variant]}
                  </>
                ),
              }))}
            />
          </Group>

          <Group
            id={id("shape")}
            title={m.shape}
            icon={SquareIcon}
            changed={settings.shape !== DEFAULT_SETTINGS.shape}
            onReset={() => setPreviewSettings({ shape: DEFAULT_SETTINGS.shape })}
            resetLabel={reset(m.shape)}
          >
            <Segmented
              size="sm"
              fullWidth
              {...named("shape")}
              value={settings.shape}
              onValueChange={(next) => next && setPreviewSettings({ shape: next as Shape })}
              options={SHAPES.map((shape) => ({
                value: shape,
                label: (
                  <>
                    {shapeGlyph(shape)}
                    {m[shape]}
                  </>
                ),
              }))}
            />
          </Group>

          <div
            className="setting-fold"
            data-collapsed={settings.shape === "sharp" || undefined}
            inert={settings.shape === "sharp"}
          >
            <div className="setting-fold-inner">
              <Group
                id={id("radius")}
                title={m.radius}
                icon={LayoutDashboardIcon}
                changed={settings.radius !== DEFAULT_RADIUS}
                onReset={() => setPreviewSettings({ radius: DEFAULT_RADIUS })}
                resetLabel={reset(m.radius)}
              >
                <Segmented
                  size="sm"
                  fullWidth
                  {...named("radius")}
                  value={settings.radius}
                  onValueChange={(next) => next && setPreviewSettings({ radius: next as Radius })}
                  options={RADII.map((radius) => ({
                    value: radius,
                    label: (
                      <>
                        {cornerGlyph(RADIUS_REM[radius])}
                        <span className="sr-only">{m.radii[radius]}</span>
                      </>
                    ),
                  }))}
                />
              </Group>
            </div>
          </div>

          <Group
            id={id("ring")}
            title={m.focusRing}
            icon={FocusIcon}
            changed={settings.ring !== DEFAULT_SETTINGS.ring}
            onReset={() => setPreviewSettings({ ring: DEFAULT_SETTINGS.ring })}
            resetLabel={reset(m.focusRing)}
          >
            <Segmented
              size="sm"
              fullWidth
              {...named("ring")}
              value={settings.ring ? "on" : "off"}
              onValueChange={(next) => next && setPreviewSettings({ ring: next === "on" })}
              options={[
                { value: "off", label: m.ringOff },
                { value: "on", label: m.ringOn },
              ]}
            />
          </Group>

          <Group
            id={id("colors")}
            title={m.colors}
            icon={ColorWheelIcon}
            changed={
              settings.base !== DEFAULT_SETTINGS.base ||
              settings.accent !== DEFAULT_SETTINGS.accent ||
              Boolean(settings.tint) ||
              Boolean(settings.color)
            }
            onReset={() =>
              setPreviewSettings({
                base: DEFAULT_SETTINGS.base,
                accent: DEFAULT_SETTINGS.accent,
                tint: null,
                color: null,
              })
            }
            resetLabel={reset(m.colors)}
          >
            <ColorCard label={m.previewBase} scale={shades(settings.base)}>
              <Select
                combobox
                fullWidth
                items={bases}
                value={settings.base}
                placeholder={m.previewBase}
                onValueChange={(value) =>
                  value && setPreviewSettings({ base: value as PreviewBase, tint: null })
                }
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
                    color: null,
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
          </Group>

          <Group
            id={id("theme")}
            title={m.colorMode}
            icon={SunIcon}
            changed={settings.theme !== null}
            onReset={() => setPreviewSettings({ theme: null })}
            resetLabel={reset(m.colorMode)}
          >
            <Segmented
              size="sm"
              fullWidth
              {...named("theme")}
              value={settings.theme ?? "auto"}
              onValueChange={(next) =>
                next &&
                setPreviewSettings({
                  theme: next === "auto" ? null : (next as "light" | "dark"),
                })
              }
              options={[
                {
                  value: "auto",
                  label: (
                    <>
                      <Icon icon={MonitorIcon} className="size-3.5" />
                      {m.auto}
                    </>
                  ),
                },
                {
                  value: "light",
                  label: (
                    <>
                      <Icon icon={SunIcon} className="size-3.5" />
                      {m.light}
                    </>
                  ),
                },
                {
                  value: "dark",
                  label: (
                    <>
                      <Icon icon={MoonIcon} className="size-3.5" />
                      {m.dark}
                    </>
                  ),
                },
              ]}
            />
          </Group>

          <Group
            id={id("dir")}
            title={m.direction}
            icon={AlignLeftIcon}
            changed={settings.dir !== null}
            onReset={() => setPreviewSettings({ dir: null, dirLocale: null })}
            resetLabel={reset(m.direction)}
          >
            <Segmented
              size="sm"
              fullWidth
              {...named("dir")}
              value={dir}
              onValueChange={(next) =>
                next &&
                setPreviewSettings(
                  next === DIRECTION[locale]
                    ? { dir: null, dirLocale: null }
                    : { dir: next as "ltr" | "rtl", dirLocale: locale },
                )
              }
              options={[
                {
                  value: "ltr",
                  label: (
                    <>
                      <Icon icon={AlignLeftIcon} className="size-3.5" />
                      {m.ltr}
                    </>
                  ),
                },
                {
                  value: "rtl",
                  label: (
                    <>
                      <Icon icon={AlignRightIcon} className="size-3.5" />
                      {m.rtl}
                    </>
                  ),
                },
              ]}
            />
          </Group>

          <SoundVolume locale={locale} />
        </div>
      </div>
      {actions
        ? createPortal(
            <Toolbar
              aria-label={m.previewControls}
              size="sm"
              surface="bare"
              expandLabels
              spacing={0}
            >
              <ToolbarButton label={m.shuffle} onClick={() => apply(shuffleLook())}>
                <Icon icon={ShuffleIcon} />
              </ToolbarButton>
              <ToolbarButton label={m.savePreset} onClick={() => setNaming(true)}>
                <Icon icon={BookmarkAddIcon} />
              </ToolbarButton>
              <ToolbarButton
                label={m.reset}
                disabled={isDefaultSettings(settings)}
                onClick={resetPreviewSettings}
              >
                <Icon icon={RefreshIcon} />
              </ToolbarButton>
            </Toolbar>,
            actions,
          )
        : null}
    </>
  );
}
