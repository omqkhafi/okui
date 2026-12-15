// SPDX-License-Identifier: Apache-2.0
"use client";

import { useRef } from "react";

import { Icon } from "../site-icon";
import { Toolbar, ToolbarButton, ToolbarLink } from "@/components/okui/toolbar";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { SunIcon } from "@/lib/okui/icons/sun";
import { TranslateIcon } from "@/lib/okui/icons/translate";
import { VolumeHighIcon } from "@/lib/okui/icons/volume-high";
import { VolumeOffIcon } from "@/lib/okui/icons/volume-off";

import { GithubStrokeMark } from "../brand-marks";
import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { REPO_URL } from "../../_lib/site";
import { setSiteSound, useSiteSound } from "../../_lib/site-sound";
import { setPageTheme, usePageTheme } from "../../_lib/use-theme";
import { openSearch, SEARCH_SHORTCUT } from "./search";
import { PreviewSettingsMenu, type PreviewSettingsHandle } from "./preview-settings";
import { useSilent } from "./sound-toggle";

// The tools at the end of the header, as one Toolbar of the library with expanding labels: six
// icons, and the one pointed at or reached with the arrow keys opens its name while the others make
// room. The settings come first and keep their name open at rest, so a reader sees where the look
// is changed; pointing at another item moves the open name there. It is one tab stop.
// Search opens the palette, which Ctrl+K or ⌘K also does; the language and the repository are
// links; the theme and the sound change in place, and the settings open their sheet.
export function HeaderTools({ locale, languageHref }: { locale: Locale; languageHref: string }) {
  const m = siteMessages[locale];
  const theme = usePageTheme();
  const silent = useSilent();
  const { enabled } = useSiteSound();
  const settings = useRef<PreviewSettingsHandle>(null);

  return (
    <div className="site-tools">
      <Toolbar
        aria-label={m.siteTools}
        surface="bare"
        expandLabels
        defaultExpanded="settings"
        spacing={0}
      >
        <ToolbarButton
          label={m.previewControls}
          value="settings"
          onClick={() => settings.current?.open()}
        >
          <Icon icon={SettingsIcon} />
        </ToolbarButton>
        <ToolbarButton label={m.search} shortcut={SEARCH_SHORTCUT} onClick={openSearch}>
          <Icon icon={SearchIcon} />
        </ToolbarButton>
        <ToolbarLink label={m.languageName} href={languageHref}>
          <Icon icon={TranslateIcon} />
        </ToolbarLink>
        {/* The name says what a press gives. Both icons are drawn and the page's class picks one,
            so the right one shows before the script has run. */}
        <ToolbarButton
          label={theme === "dark" ? m.lightTheme : m.darkTheme}
          value="theme"
          onClick={() => setPageTheme(theme === "dark" ? "light" : "dark")}
        >
          <Icon icon={MoonIcon} className="dark:hidden" />
          <Icon icon={SunIcon} className="hidden dark:block" />
        </ToolbarButton>
        {/* A press turns the site's sound on or off; the level is in the settings sheet. */}
        <ToolbarButton
          label={enabled ? m.soundOff : m.soundOn}
          value="sound"
          onClick={() => setSiteSound({ enabled: !enabled })}
        >
          <Icon icon={silent ? VolumeOffIcon : VolumeHighIcon} />
        </ToolbarButton>
        <ToolbarLink label={m.repository} href={REPO_URL}>
          <Icon>
            <GithubStrokeMark />
          </Icon>
        </ToolbarLink>
      </Toolbar>
      <PreviewSettingsMenu locale={locale} ref={settings} />
    </div>
  );
}
