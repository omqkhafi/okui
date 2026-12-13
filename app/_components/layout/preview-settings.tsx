// SPDX-License-Identifier: Apache-2.0
"use client";

import { Suspense, lazy, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

import { Icon } from "@/components/okui/icon";
import { CloseIcon } from "@/lib/okui/icons/close";
import { PaletteIcon } from "@/lib/okui/icons/palette";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { setPreviewSettings, usePreviewSettings, depthAttr } from "../../_lib/preview-settings";
import { CONTROL_ICON } from "../control";
import { PreviewThemeStyle } from "./preview-theme-style";

/** What the header holds to open the sheet from a button of its own. */
export type PreviewSettingsHandle = { open: () => void };

const Panel = lazy(() => import("./preview-settings-panel"));

// One place for how every live example looks: shape, radius, color mode, colors and direction. It
// is a side sheet on a native modal dialog: it traps focus, closes on Escape and gives focus back to
// the button, like the mobile drawer. The page stays visible beside it, and the examples read the
// same store, so a change shows at once and stays for the next page. The controls load the first
// time the sheet opens, so the page does not carry them. The button that opens it is the header's:
// it calls `open` on the handle.
export function PreviewSettingsMenu({
  locale,
  ref,
}: {
  locale: Locale;
  ref: Ref<PreviewSettingsHandle>;
}) {
  const m = siteMessages[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [actions, setActions] = useState<HTMLElement | null>(null);
  const settings = usePreviewSettings();
  useImperativeHandle(ref, () => ({
    open: () => {
      setOpened(true);
      dialog.current?.showModal();
    },
  }));

  // A direction chosen on a page of one language does not follow the reader to the other: the page
  // goes back to its own direction, and the reader can choose again.
  useEffect(() => {
    if (settings.dir !== null && settings.dirLocale !== locale) {
      setPreviewSettings({ dir: null, dirLocale: null });
    }
  }, [settings.dir, settings.dirLocale, locale]);

  return (
    <>
      <PreviewThemeStyle />
      <dialog
        ref={dialog}
        aria-label={m.previewControls}
        className="sheet settings-sheet"
        data-look-variant={settings.variant}
        data-look-depth={depthAttr(settings.variant, settings.depth)}
        suppressHydrationWarning
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="settings-head">
          <Icon icon={PaletteIcon} className="size-5" />
          <div className="settings-heading">
            <p className="settings-title">{m.previewControls}</p>
            <p className="settings-note" title={m.previewControlsNote}>
              {m.previewControlsNote}
            </p>
          </div>
          <button
            type="button"
            className={CONTROL_ICON}
            aria-label={m.closeSettings}
            onClick={() => dialog.current?.close()}
          >
            <Icon icon={CloseIcon} />
          </button>
        </div>
        <div className="settings-actions" ref={setActions} />
        {opened ? (
          <Suspense fallback={null}>
            <Panel locale={locale} actions={actions} />
          </Suspense>
        ) : null}
      </dialog>
    </>
  );
}
