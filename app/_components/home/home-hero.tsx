// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { CheckIcon } from "@/lib/okui/icons/check";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";

import { localePath, type Locale } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import {
  INSTALL_COMMAND,
  REGISTRY_NAME,
  REGISTRY_URL_TEMPLATE,
  SHADCN_RUN,
  SITE_URL,
} from "../../_lib/site";
import { IntentLink as Link } from "../layout/intent-link";
import { Icon } from "../site-icon";
import { useHomeLang } from "./home-lang";

const INIT_COMMAND = `${SHADCN_RUN} init ${SITE_URL}/r/init.json`;

function buildAiPrompt(lang: Locale): string {
  return [
    `Use OKUI (${SITE_URL}) as the UI component library for this project.`,
    `Read the docs index at ${SITE_URL}/${lang}/llms.txt (or add .md to any docs page URL) before guessing props or item names.`,
    `- Fresh project: ${INIT_COMMAND}`,
    `- Existing shadcn project: ${SHADCN_RUN} registry add "${REGISTRY_NAME}=${REGISTRY_URL_TEMPLATE}"`,
    `- Add components: ${INSTALL_COMMAND} ${REGISTRY_NAME}/<name>`,
    `- Components install into components/okui/ (never components/ui/), use logical CSS only, wrap the app in MessagesProvider with Estedad font, and follow UI SDK behavior without Radix or asChild.`,
  ].join("\n");
}

/** Compact, pure-CSS hero inspired by editorial galleries: fast first paint, zero canvas loops. */
export function HomeHero({
  locale,
  version,
  componentCount,
  iconCount,
}: {
  locale: Locale;
  version: string;
  componentCount: number;
  iconCount: number;
}) {
  const { lang, dir } = useHomeLang(locale);
  const site = siteMessages[lang];
  const h = site.home;
  const [copied, setCopied] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);

  const eyebrow = h.eyebrow
    .replace("{version}", version)
    .replace("{components}", String(componentCount))
    .replace("{icons}", iconCount.toLocaleString("en-US"));

  const copyInit = () => {
    void navigator.clipboard.writeText(INIT_COMMAND).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const copyPrompt = () => {
    void navigator.clipboard.writeText(buildAiPrompt(lang)).then(() => {
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 1800);
    });
  };

  return (
    <div className="hero-stage">
      <div className="hero-pattern" aria-hidden="true" />
      <div className="hero-copy" lang={lang} dir={dir}>
        <p className="hero-eyebrow ok-text">
          <span className="hero-eyebrow-dot" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 id="hero-title" className="hero-title ok-text">
          {site.heroTitle} <span className="hero-title-tail">{site.heroTitleTail}</span>
        </h1>
        <p className="hero-subtitle ok-text">{h.subtitle}</p>
        <div className="hero-actions">
          <Link
            href={localePath(lang, "/docs/components")}
            className="hero-cta-primary ok-focus-ring ok-press"
          >
            <span>{h.primaryCta}</span>
            <Icon icon={ChevronRightIcon} size={16} />
          </Link>
          <button
            type="button"
            className="hero-cta-cli ok-focus-ring ok-press"
            title={INIT_COMMAND}
            onClick={copyInit}
          >
            <span className="hero-cli-text" dir="ltr">
              <span className="hero-cli-prompt" aria-hidden="true">
                $
              </span>{" "}
              shadcn init @okui
            </span>
            <span className="hero-cli-badge">
              <Icon icon={copied ? CheckIcon : CopyIcon} size={14} />
              <span>{copied ? h.copiedInit : site.copy}</span>
            </span>
          </button>
          <button
            type="button"
            className="hero-cta-quiet ok-focus-ring ok-press"
            data-copied={promptCopied ? "" : undefined}
            onClick={copyPrompt}
          >
            <Icon icon={promptCopied ? CheckIcon : SparklesIcon} size={15} />
            <span>{promptCopied ? h.copiedAiPrompt : h.copyAiPrompt}</span>
          </button>
          <Link
            href={localePath(lang, "/create")}
            className="hero-cta-quiet ok-focus-ring ok-press"
          >
            {h.secondaryCta}
          </Link>
        </div>
      </div>
    </div>
  );
}
