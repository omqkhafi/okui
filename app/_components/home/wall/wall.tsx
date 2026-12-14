// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type ComponentType, type CSSProperties } from "react";
import { flushSync } from "react-dom";

import { Icon } from "@/components/okui/icon";
import { Segmented } from "@/components/okui/segmented";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";

import { DIRECTION, localePath, type Locale } from "../../../_lib/locale";
import { siteMessages } from "../../../_lib/messages";
import { usePreviewSettings } from "../../../_lib/preview-settings";
import { BUTTON_PRIMARY } from "../../control";
import { IntentLink as Link } from "../../layout/intent-link";
import { WorksWith } from "../works-with";

import { BookingScene } from "./booking";
import { CommandsScene } from "./commands";
import { ComposerScene } from "./composer";
import { HeroDots } from "./hero-dots";
import { PreferencesScene } from "./preferences";
import { ReleaseScene } from "./release";
import { RevenueScene } from "./revenue";
import type { SceneLang, SceneProps } from "./scene";
import { StorageScene } from "./storage";
import { TransferScene } from "./transfer";
import { VerifyScene } from "./verify";

const SCENES = {
  composer: ComposerScene,
  revenue: RevenueScene,
  transfer: TransferScene,
  booking: BookingScene,
  release: ReleaseScene,
  commands: CommandsScene,
  storage: StorageScene,
  verify: VerifyScene,
  preferences: PreferencesScene,
} satisfies Record<string, ComponentType<SceneProps>>;

export type SceneId = keyof typeof SCENES;

export type WallTile = {
  scene: SceneId;
  /** How many of the twelve columns the tile takes on a wide screen. 7 is also two rows tall. */
  span: 4 | 5 | 7;
  /** The registry items the scene is built from: what its command installs. */
  items: string[];
  /** The pages of the components to name under the scene, in each language. */
  parts: Record<SceneLang, { title: string; href: string }[]>;
};

const INSTALL = "bunx --bun shadcn@latest add";

// The top of the home page: one claim, the two languages as big as the claim, and the wall under
// them, pieces of a product running on the page's own surface. The switch turns all of it between
// English and Arabic: the words, the direction and the place of every tile.
export function Wall({
  locale,
  count,
  tiles,
}: {
  locale: Locale;
  /** How many components the registry has pages for. */
  count: number;
  tiles: WallTile[];
}) {
  const settings = usePreviewSettings();
  const [chosen, setChosen] = useState<SceneLang | null>(null);
  // Until the switch is used, the wall follows the page, or the direction of the preview settings.
  const lang: SceneLang = chosen ?? ((settings.dir ?? DIRECTION[locale]) === "rtl" ? "ar" : "en");
  const site = siteMessages[lang];
  const m = site.studio;
  const dir = lang === "ar" ? "rtl" : "ltr";

  // Where the browser can, each tile travels to its mirrored place.
  const turn = (next: SceneLang) => {
    const root = document.documentElement;
    if (
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setChosen(next);
      return;
    }
    root.setAttribute("data-wall-turn", "");
    void document
      .startViewTransition(() => flushSync(() => setChosen(next)))
      .finished.finally(() => root.removeAttribute("data-wall-turn"));
  };

  return (
    <>
      <div className="hero-stage">
        <HeroDots turn={lang} />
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
          <div className="hero-ways">
            <Link href={localePath(lang, "/docs/components")} className={BUTTON_PRIMARY}>
              {site.browseComponents.replace("{count}", String(count))}
            </Link>
            {/* The languages keep their places while the page turns around them. */}
            <div dir="ltr">
              <Segmented
                size="lg"
                aria-label={m.language}
                value={lang}
                onValueChange={(value) => value && turn(value as SceneLang)}
                // Each language names itself, in itself.
                options={[
                  { value: "en", label: <span lang="en">English</span> },
                  { value: "ar", label: <span lang="ar">العربية</span> },
                ]}
              />
            </div>
          </div>
          <WorksWith label={site.worksWith} />
        </div>
      </div>
      <section className="showcase" aria-label={siteMessages[locale].studio.label}>
        <MessagesProvider lang={lang}>
          <div className="wall" dir={dir} lang={lang}>
            {tiles.map((tile, index) => {
              const Scene = SCENES[tile.scene];
              return (
                <article
                  key={tile.scene}
                  className="tile"
                  data-span={tile.span}
                  style={{ "--i": index, "--vt": `wall-${tile.scene}` } as CSSProperties}
                >
                  <div className="tile-stage">
                    {/* A new language is a new scene, so no half-finished state is carried over. */}
                    <Scene key={lang} lang={lang} />
                  </div>
                  <footer className="tile-foot">
                    <ul className="tile-parts">
                      {tile.parts[lang].map((part) => (
                        <li key={part.href}>
                          <Link href={part.href} className="tile-part ok-focus-ring">
                            {part.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <CopyItems items={tile.items} label={m.copy} copied={m.copied} />
                  </footer>
                </article>
              );
            })}
          </div>
        </MessagesProvider>
      </section>
    </>
  );
}

function CopyItems({ items, label, copied }: { items: string[]; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  const command = `${INSTALL} ${items.map((item) => `@okui/${item}`).join(" ")}`;
  const copy = () => {
    void navigator.clipboard.writeText(command).then(() => {
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    });
  };
  return (
    <button
      type="button"
      className="tile-copy ok-focus-ring ok-press"
      title={command}
      aria-label={done ? copied : label}
      onClick={copy}
    >
      <Icon icon={done ? CheckIcon : CopyIcon} size={16} />
    </button>
  );
}
