// SPDX-License-Identifier: Apache-2.0
"use client";

import { Cancel01Icon, Settings02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef } from "react";

import { Icon } from "@/components/okui/icon";

import { DIRECTION, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import {
  RADII,
  isDefaultSettings,
  resetPreviewSettings,
  setPreviewSettings,
  usePreviewSettings,
} from "../../_lib/preview-settings";
import { Choice } from "../choice";
import { CONTROL_ICON } from "../control";

// One place for how every live example looks: shape, radius, color mode and direction. It is a side
// sheet on a native modal dialog: it traps focus, closes on Escape and gives focus back to the
// button, like the mobile drawer. The page stays visible beside it, and the examples read the same
// store, so a change shows at once and stays for the next page.
export function PreviewSettingsMenu({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const settings = usePreviewSettings();
  const dir = settings.dir ?? DIRECTION[locale];

  // A direction chosen on a page of one language does not follow the reader to the other: the page
  // goes back to its own direction, and the reader can choose again.
  useEffect(() => {
    if (settings.dir !== null && settings.dirLocale !== locale) {
      setPreviewSettings({ dir: null, dirLocale: null });
    }
  }, [settings.dir, settings.dirLocale, locale]);

  return (
    <>
      <button
        type="button"
        className={CONTROL_ICON}
        aria-label={m.previewControls}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon icon={Settings02Icon} />
      </button>
      <dialog
        ref={dialog}
        aria-label={m.previewControls}
        className="sheet"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="sheet-bar">
          <p className="settings-title">{m.previewControls}</p>
          <button
            type="button"
            className={CONTROL_ICON}
            aria-label={m.closeSettings}
            onClick={() => dialog.current?.close()}
          >
            <Icon icon={Cancel01Icon} />
          </button>
        </div>
        <p className="settings-note">{m.previewControlsNote}</p>
        <Choice
          legend={m.shape}
          name="settings-shape"
          value={settings.shape}
          onChange={(shape) => setPreviewSettings({ shape })}
          options={[
            { value: "sharp", label: m.sharp },
            { value: "rounded", label: m.rounded },
            { value: "pill", label: m.pill },
          ]}
        />
        {settings.shape === "sharp" ? null : (
          <Choice
            legend={m.radius}
            name="settings-radius"
            value={settings.radius}
            onChange={(radius) => setPreviewSettings({ radius })}
            options={RADII.map((value) => ({ value, label: m.radii[value] }))}
          />
        )}
        <Choice
          legend={m.colorMode}
          name="settings-theme"
          value={settings.theme ?? "auto"}
          onChange={(value) => setPreviewSettings({ theme: value === "auto" ? null : value })}
          options={[
            { value: "auto", label: m.auto },
            { value: "light", label: m.light },
            { value: "dark", label: m.dark },
          ]}
        />
        <Choice
          legend={m.direction}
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
            { value: "ltr", label: m.ltr },
            { value: "rtl", label: m.rtl },
          ]}
        />
        <button
          type="button"
          className="stage-reset ok-focus-ring ok-press"
          disabled={isDefaultSettings(settings)}
          onClick={resetPreviewSettings}
        >
          {m.reset}
        </button>
      </dialog>
    </>
  );
}
