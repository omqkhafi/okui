// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Cancel01Icon,
  PaintBoardIcon,
  RefreshIcon,
  Settings02Icon,
} from "@hugeicons/core-free-icons";
import { Suspense, lazy, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/okui/icon";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import {
  isDefaultSettings,
  resetPreviewSettings,
  setPreviewSettings,
  usePreviewSettings,
} from "../../_lib/preview-settings";
import { CONTROL_ICON } from "../control";
import { PreviewThemeStyle } from "./preview-theme-style";

const Panel = lazy(() => import("./preview-settings-panel"));

// One place for how every live example looks: shape, radius, color mode, colors and direction. It
// is a side sheet on a native modal dialog: it traps focus, closes on Escape and gives focus back to
// the button, like the mobile drawer. The page stays visible beside it, and the examples read the
// same store, so a change shows at once and stays for the next page. The controls load the first
// time the sheet opens, so the page does not carry them.
export function PreviewSettingsMenu({ locale }: { locale: Locale }) {
  const m = siteMessages[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const settings = usePreviewSettings();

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
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
      >
        <Icon icon={Settings02Icon} />
      </button>
      <PreviewThemeStyle />
      <dialog
        ref={dialog}
        aria-label={m.previewControls}
        className="sheet settings-sheet"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="settings-head">
          <Icon icon={PaintBoardIcon} className="size-5" />
          <div className="settings-heading">
            <p className="settings-title">{m.previewControls}</p>
            <p className="settings-note">{m.previewControlsNote}</p>
          </div>
          <button
            type="button"
            className={`${CONTROL_ICON} ms-auto`}
            aria-label={m.reset}
            disabled={isDefaultSettings(settings)}
            onClick={resetPreviewSettings}
          >
            <Icon icon={RefreshIcon} />
          </button>
          <button
            type="button"
            className={CONTROL_ICON}
            aria-label={m.closeSettings}
            onClick={() => dialog.current?.close()}
          >
            <Icon icon={Cancel01Icon} />
          </button>
        </div>
        {opened ? (
          <Suspense fallback={null}>
            <Panel locale={locale} />
          </Suspense>
        ) : null}
      </dialog>
    </>
  );
}
