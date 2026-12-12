// SPDX-License-Identifier: Apache-2.0
// The live parts of the Shadows page. Every number comes from foundation.css through
// `app/_lib/shadows.ts`, so what is drawn and listed here is what ships.
import { IntentLink as Link } from "../layout/intent-link";
import type { CSSProperties, ReactNode } from "react";

import { getPageByPath } from "../../_lib/content";
import { localePath, type Locale } from "../../_lib/locale";
import {
  LIT_TOKENS,
  SHADOW_LEVELS,
  SHADOW_PAGE,
  SHADOW_RUNGS,
  layerSummary,
  parseLayer,
  shadowLayerSources,
  shadowLayers,
  type ShadowRung,
} from "../../_lib/shadows";
import { CopyButton } from "../copy-button";

// Written out in full, because Tailwind reads the source for class names.
const RUNG_CLASS: Record<ShadowRung, string> = {
  "2xs": "shadow-2xs",
  xs: "shadow-xs",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  xl: "shadow-xl",
  "2xl": "shadow-2xl",
};

/**
 * A page of its own in one mode. `.light` and `.dark` carry the theme's colors and the shadow
 * numbers of the mode, whatever mode the site is in, so both can sit side by side.
 */
function Scope({
  mode,
  label,
  children,
}: {
  mode: "light" | "dark";
  label: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`${mode} flex flex-col gap-4 overflow-hidden rounded-xl border border-border bg-background px-5 pt-5 pb-12 text-foreground`}
      data-ok-scope=""
      aria-label={label}
    >
      <p className="m-0 text-xs font-medium text-muted-foreground" aria-hidden="true">
        {label}
      </p>
      {children}
    </section>
  );
}

function Panels({
  locale,
  region,
  children,
}: {
  locale: Locale;
  region: string;
  children: ReactNode;
}) {
  const t = SHADOW_PAGE[locale];
  return (
    <div role="group" aria-label={region} className="not-prose my-6 grid gap-4 lg:grid-cols-2">
      <Scope mode="light" label={t.light}>
        {children}
      </Scope>
      <Scope mode="dark" label={t.dark}>
        {children}
      </Scope>
    </div>
  );
}

/** Every rung on a card, on a light page and on a dark one. */
export function ShadowScale({ locale }: { locale: Locale }) {
  const t = SHADOW_PAGE[locale];
  const index = locale === "ar" ? 1 : 0;
  return (
    <Panels locale={locale} region={t.region}>
      <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {SHADOW_RUNGS.map((rung) => {
          const level = SHADOW_LEVELS.find((entry) => entry.rung === rung)!;
          return (
            <div
              key={rung}
              className={`${RUNG_CLASS[rung]} inset-shadow-lit flex h-24 flex-col justify-between rounded-xl bg-card p-3 text-card-foreground`}
            >
              <code dir="ltr" className="text-xs font-medium">
                {RUNG_CLASS[rung]}
              </code>
              <span className="text-xs text-muted-foreground">{level.name[index]}</span>
            </div>
          );
        })}
      </div>
    </Panels>
  );
}

/** One shadow, added a layer at a time, so each layer can be seen on its own. */
export function ShadowLayers({ locale }: { locale: Locale }) {
  const t = SHADOW_PAGE[locale];
  // The three layers of the rung, then the light a surface adds beside them.
  const layers = [...shadowLayerSources("md"), "var(--ok-lit)"];
  return (
    <Panels locale={locale} region={t.anatomyRegion}>
      <ol className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-7 p-0">
        {layers.map((_, count) => (
          <li key={count} className="flex flex-col gap-2">
            <div
              className="h-20 rounded-xl bg-card"
              style={{ boxShadow: layers.slice(0, count + 1).join(", ") } as CSSProperties}
            />
            <p className="m-0 text-xs leading-5">
              <span className="font-medium">{t.layerNames[count]}</span>
              <span className="block text-muted-foreground">{t.layerNotes[count]}</span>
            </p>
          </li>
        ))}
      </ol>
    </Panels>
  );
}

function Layers({ rung }: { rung: ShadowRung }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
      {shadowLayers(rung).map((layer, index) => (
        <li key={index} dir="ltr" className="text-xs text-muted-foreground tabular-nums">
          <code>{layerSummary(layer)}</code>
        </li>
      ))}
    </ul>
  );
}

/** The scale as a table: the token, the Tailwind class, the layers, and a button to copy each name. */
export function ShadowTokens({ locale }: { locale: Locale }) {
  const t = SHADOW_PAGE[locale];
  const labels = { done: t.copied, failed: t.copyFailed };
  const index = locale === "ar" ? 1 : 0;
  const rows = [...SHADOW_RUNGS, "inset", "pressed"] as const;
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {t.token}
            </th>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {t.class}
            </th>
            <th scope="col" className="hidden px-4 py-2 text-start font-medium md:table-cell">
              {t.layers}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((name) => (
            <tr key={name} className="border-t border-border align-top">
              <th scope="row" className="px-4 py-3 text-start font-normal">
                <span className="flex items-center gap-1">
                  <code dir="ltr" className="text-xs">{`--ok-shadow-${name}`}</code>
                  <CopyButton text={`var(--ok-shadow-${name})`} label={t.copyToken} {...labels} />
                </span>
              </th>
              <td className="px-4 py-3">
                <span className="flex items-center gap-1">
                  <code dir="ltr" className="text-xs">{`shadow-${name}`}</code>
                  <CopyButton text={`shadow-${name}`} label={t.copyClass} {...labels} />
                </span>
              </td>
              <td className="hidden px-4 py-3 md:table-cell">
                {name === "inset" || name === "pressed" ? (
                  <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                    {shadowLayerSources(name)
                      .filter((layer) => !layer.startsWith("0 0 0 0"))
                      .map((layer, index) => (
                        <li key={index} dir="ltr" className="text-xs text-muted-foreground">
                          <code>{layerSummary(parseLayer(layer))}</code>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <Layers rung={name} />
                )}
              </td>
            </tr>
          ))}
          {LIT_TOKENS.map((lit) => (
            <tr key={lit.token} className="border-t border-border align-top">
              <th scope="row" className="px-4 py-3 text-start font-normal">
                <span className="flex items-center gap-1">
                  <code dir="ltr" className="text-xs">
                    {lit.token}
                  </code>
                  <CopyButton text={`var(${lit.token})`} label={t.copyToken} {...labels} />
                </span>
              </th>
              <td className="px-4 py-3">
                <span className="flex items-center gap-1">
                  <code dir="ltr" className="text-xs">
                    {lit.className}
                  </code>
                  <CopyButton text={lit.className} label={t.copyClass} {...labels} />
                </span>
              </td>
              <td className="hidden px-4 py-3 text-xs text-muted-foreground md:table-cell">
                {lit.layers[index]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Which component wears which rung, in the order of the scale. */
export function ShadowUses({ locale }: { locale: Locale }) {
  const t = SHADOW_PAGE[locale];
  const index = locale === "ar" ? 1 : 0;
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {t.level}
            </th>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {t.use}
            </th>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {t.components}
            </th>
          </tr>
        </thead>
        <tbody>
          {SHADOW_LEVELS.map((level) => (
            <tr key={level.rung} className="border-t border-border align-top">
              <th scope="row" className="px-4 py-3 text-start font-normal">
                <code dir="ltr" className="text-xs">
                  {RUNG_CLASS[level.rung]}
                </code>
                <span className="block text-xs text-muted-foreground">{level.name[index]}</span>
              </th>
              <td className="px-4 py-3 text-muted-foreground">{level.use[index]}</td>
              <td className="px-4 py-3">
                {level.uses.length === 0 ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-1 p-0">
                    {level.uses.map((use) => {
                      const page = getPageByPath(locale, `/docs/components/${use.component}`);
                      return (
                        <li key={`${use.component}:${use.part[0]}`} className="text-xs">
                          {page ? (
                            <Link href={localePath(locale, page.path)}>{page.title}</Link>
                          ) : (
                            <span>{use.component}</span>
                          )}
                          <span className="text-muted-foreground"> · {use.part[index]}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
