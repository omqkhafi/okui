// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "../site-icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { BookmarkAddIcon } from "@/lib/okui/icons/bookmark-add";
import { CheckIcon } from "@/lib/okui/icons/check";
import { TrashIcon } from "@/lib/okui/icons/trash";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { encodePreset, presetCommand } from "../../_lib/preset-code";
import { ACCENT_HEX, BASE_HEX } from "../../_lib/preview-colors";
import {
  deletePreset,
  presetOf,
  savePreset,
  usePresets,
  type Preset,
  type PresetSettings,
} from "../../_lib/preview-presets";
import { setPreviewSettings, type PreviewSettings } from "../../_lib/preview-settings";
import { CopyCommandIcon, PresetLoad, PresetResult } from "./preset-share";

function Dot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-3 shrink-0 rounded-full ring-1 ring-foreground/20 ring-inset"
      style={{ background: color }}
    />
  );
}

/** The two swatches of a preset: its base (or tint of your own) and its accent (or color of your own). */
function swatches(look: PresetSettings): [string, string | null] {
  const base = look.tint
    ? `oklch(0.7 ${look.tint.chroma} ${look.tint.hue})`
    : (BASE_HEX[look.base] ?? "var(--muted)");
  const accent = look.color ?? (look.accent ? ACCENT_HEX[look.accent] : null);
  return [base, accent ?? null];
}

const UNDO_MS = 6000;

/**
 * The presets of the settings sheet as one section: the field that loads a code, the preset just
 * saved, and the saved list, one row each. A row applies its preset, and has its own actions at the
 * end: copy the command, delete (which can be undone for a few seconds).
 */
export function PresetsSection({
  locale,
  settings,
  saved,
  onCloseSaved,
}: {
  locale: Locale;
  settings: PreviewSettings;
  saved: { name: string; code: string } | null;
  onCloseSaved: () => void;
}) {
  const m = siteMessages[locale];
  const presets = usePresets();
  const [removed, setRemoved] = useState<Preset | null>(null);
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  const current = encodePreset(presetOf(settings));
  const apply = (look: PresetSettings) => setPreviewSettings(look);

  return (
    <section className="cp-group presets">
      <div className="cp-label">
        <h3>
          <Icon icon={BookmarkAddIcon} size={14} />
          {m.presets}
        </h3>
      </div>
      <PresetLoad locale={locale} />
      {saved ? (
        <PresetResult
          locale={locale}
          name={saved.name}
          code={saved.code}
          command={presetCommand(saved.code)}
          onClose={onCloseSaved}
        />
      ) : null}
      {presets.length > 0 ? (
        <ul className="preset-list">
          {presets.map((preset) => {
            const code = encodePreset(preset.settings);
            const isCurrent = code === current;
            const [base, accent] = swatches(preset.settings);
            return (
              <li key={preset.id} className="preset" data-current={isCurrent || undefined}>
                <button
                  type="button"
                  className="preset-apply ok-focus-ring"
                  aria-label={m.presetApply.replace("{name}", preset.name)}
                  aria-current={isCurrent || undefined}
                  onClick={() => apply(preset.settings)}
                >
                  <span className="preset-dots" aria-hidden="true">
                    <Dot color={base} />
                    {accent ? <Dot color={accent} /> : null}
                  </span>
                  <span className="preset-text">
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-meta">
                      {m.variants[preset.settings.variant]} · {m[preset.settings.shape]}
                    </span>
                  </span>
                  {isCurrent ? (
                    <span className="preset-mark">
                      <Icon icon={CheckIcon} className="size-3.5" />
                      {m.presetCurrent}
                    </span>
                  ) : null}
                </button>
                <span className="preset-actions">
                  <CopyCommandIcon
                    locale={locale}
                    name={preset.name}
                    command={presetCommand(code)}
                  />
                  <Tooltip type="label">
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          aria-label={m.presetDelete.replace("{name}", preset.name)}
                          onClick={() => {
                            deletePreset(preset.id);
                            setRemoved(preset);
                          }}
                        />
                      }
                    >
                      <Icon icon={TrashIcon} />
                    </TooltipTrigger>
                    <TooltipContent>{m.presetRemove}</TooltipContent>
                  </Tooltip>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="preset-empty">{m.presetEmpty}</p>
      )}
      {removed ? (
        <p className="preset-undo" role="status">
          <span>{m.presetRemoved.replace("{name}", removed.name)}</span>
          <Button
            type="button"
            size="xs"
            variant="ghost"
            onClick={() => {
              savePreset(removed.name, removed.settings);
              setRemoved(null);
            }}
          >
            {m.presetUndo}
          </Button>
        </p>
      ) : null}
    </section>
  );
}
