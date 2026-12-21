// SPDX-License-Identifier: Apache-2.0
"use client";

import { Icon } from "../site-icon";
import { CheckIcon } from "@/lib/okui/icons/check";

import type { Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { useHomeLang } from "./home-lang";
import { HeroDots } from "./wall/hero-dots";
import { WorksWith } from "./works-with";

/** The claim at the top of the home page, in the page language or the preview direction. */
export function HomeHero({ locale }: { locale: Locale }) {
  const { lang, dir } = useHomeLang(locale);
  const site = siteMessages[lang];
  return (
    <div className="hero-stage">
      <HeroDots />
      <div className="hero-copy" lang={lang} dir={dir}>
        <h1 id="hero-title" className="hero-title ok-text">
          {site.heroTitle} <span className="hero-title-tail">{site.heroTitleTail}</span>
        </h1>
        <ul className="hero-checks">
          {site.heroChecks.map((check) => (
            <li key={check}>
              <Icon icon={CheckIcon} size={16} />
              {check}
            </li>
          ))}
        </ul>
        <WorksWith label={site.worksWith} />
      </div>
    </div>
  );
}
