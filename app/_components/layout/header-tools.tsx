// SPDX-License-Identifier: Apache-2.0
"use client";

import { useRef } from "react";

import {
  ExpandingButtonGroup,
  type ExpandingButtonItem,
} from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { SearchIcon } from "@/lib/okui/icons/search";
import { SettingsIcon } from "@/lib/okui/icons/settings";
import { SunIcon } from "@/lib/okui/icons/sun";
import { TranslateIcon } from "@/lib/okui/icons/translate";
import { VolumeHighIcon } from "@/lib/okui/icons/volume-high";
import { VolumeOffIcon } from "@/lib/okui/icons/volume-off";

import { GithubMark } from "../brand-marks";
import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { REPO_URL } from "../../_lib/site";
import { setSiteSound, useSiteSound } from "../../_lib/site-sound";
import { setPageTheme, usePageTheme } from "../../_lib/use-theme";
import { openSearch } from "./search";
import { PreviewSettingsMenu, type PreviewSettingsHandle } from "./preview-settings";
import { useSilent } from "./sound-toggle";

// The tools at the end of the header, as one Expanding Button Group of the library: six icons,
// and the one pointed at or reached with the arrow keys opens its name while the others make
// room. No name is open at rest, so the group is as narrow as the icons. It is one tab stop.
// Search opens the palette, which Ctrl+K or ⌘K also does; the language and the repository are
// links; the theme and the sound change in place, and the settings open their sheet.
export function HeaderTools({ locale, languageHref }: { locale: Locale; languageHref: string }) {
  const m = siteMessages[locale];
  const theme = usePageTheme();
  const silent = useSilent();
  const { enabled } = useSiteSound();
  const settings = useRef<PreviewSettingsHandle>(null);

  const items: ExpandingButtonItem[] = [
    { id: "search", label: m.search, icon: <Icon icon={SearchIcon} />, onSelect: openSearch },
    {
      id: "language",
      label: m.languageName,
      icon: <Icon icon={TranslateIcon} />,
      href: languageHref,
    },
    {
      id: "theme",
      // The name says what a press gives. Both icons are drawn and the page's class picks one,
      // so the right one shows before the script has run.
      label: theme === "dark" ? m.lightTheme : m.darkTheme,
      icon: (
        <>
          <Icon icon={MoonIcon} className="dark:hidden" />
          <Icon icon={SunIcon} className="hidden dark:block" />
        </>
      ),
      onSelect: () => setPageTheme(theme === "dark" ? "light" : "dark"),
    },
    {
      id: "sound",
      // A press turns the site's sound on or off; the level is in the settings sheet.
      label: enabled ? m.soundOff : m.soundOn,
      icon: <Icon icon={silent ? VolumeOffIcon : VolumeHighIcon} />,
      onSelect: () => setSiteSound({ enabled: !enabled }),
    },
    {
      id: "repository",
      label: m.repository,
      icon: (
        <Icon>
          <GithubMark />
        </Icon>
      ),
      href: REPO_URL,
    },
    {
      id: "settings",
      label: m.previewControls,
      icon: <Icon icon={SettingsIcon} />,
      onSelect: () => settings.current?.open(),
    },
  ];

  return (
    <div className="site-tools">
      <ExpandingButtonGroup
        aria-label={m.siteTools}
        variant="ghost"
        defaultExpanded={null}
        spacing={0}
        items={items}
      />
      <PreviewSettingsMenu locale={locale} ref={settings} />
    </div>
  );
}
