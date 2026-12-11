// SPDX-License-Identifier: Apache-2.0
// The tables of the Micro interactions and Morph pages. Every number is read from the files that
// ship (lib/okui/micro.ts, foundation.css), so a table cannot say something the library does not do.
import { IntentLink as Link } from "../layout/intent-link";

import { MICRO } from "@/lib/okui/micro";

import { getPageByPath } from "../../_lib/content";
import { localePath, type Locale } from "../../_lib/locale";
import {
  MICRO_LABELS,
  MICRO_PAGE,
  MICRO_USES,
  MORPH_TOKENS,
  MORPH_USES,
  componentPath,
  pick,
} from "../../_lib/micro-page";
import { curveLabel, foundationToken } from "../../_lib/micro-tokens";
import { CopyButton } from "../copy-button";

function Frame({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted text-xs text-muted-foreground">
          <tr>
            {head.map((name) => (
              <th key={name} scope="col" className="px-4 py-2 text-start font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Token({ name, locale }: { name: string; locale: Locale }) {
  const t = MICRO_PAGE[locale];
  return (
    <span className="flex items-center gap-1">
      <code dir="ltr" className="text-xs">
        {name}
      </code>
      <CopyButton
        text={`var(${name})`}
        label={t.copyToken}
        done={t.copiedToken}
        failed={t.copyTokenFailed}
      />
    </span>
  );
}

function ComponentLink({ locale, component }: { locale: Locale; component: string }) {
  const page = getPageByPath(locale, componentPath(component));
  return page ? (
    <Link href={localePath(locale, page.path)}>{page.title}</Link>
  ) : (
    <span>{component}</span>
  );
}

/** The dictionary: each micro interaction, how it is turned on, its length and curve, and its reduced form. */
export function MicroTable({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  return (
    <Frame head={[t.name, t.use, t.length, t.curve, t.reduced, t.direction]}>
      {MICRO.map((entry) => {
        const label = MICRO_LABELS[entry.name];
        const curve = curveLabel(entry.curve);
        return (
          <tr key={entry.name} className="border-t border-border align-top">
            <th scope="row" className="px-4 py-3 text-start font-normal">
              <code dir="ltr" className="text-xs font-medium">
                {entry.name}
              </code>
              <span className="block text-xs text-muted-foreground">
                {pick(label.name, locale)}
              </span>
            </th>
            <td className="px-4 py-3">
              <code dir="ltr" className="text-xs">
                {entry.use}
              </code>
            </td>
            <td className="px-4 py-3">
              <span dir="ltr" className="block text-xs tabular-nums">
                {entry.band === "instant" ? "0 ms" : `${entry.ms} ms`}
              </span>
              {entry.token === "none" ? null : <Token name={entry.token} locale={locale} />}
              <span className="block text-xs text-muted-foreground">{t[entry.band]}</span>
            </td>
            <td className="px-4 py-3">
              {curve.token ? <Token name={curve.token} locale={locale} /> : null}
              {curve.word ? (
                <code dir="ltr" className="text-xs">
                  {curve.word}
                </code>
              ) : null}
              {!curve.token && !curve.word ? (
                <span className="text-muted-foreground">—</span>
              ) : null}
            </td>
            <td className="px-4 py-3 text-muted-foreground">{pick(label.reduced, locale)}</td>
            <td className="px-4 py-3 text-muted-foreground">
              {entry.direction === "along-the-line" ? t.flips : t.fixed}
            </td>
          </tr>
        );
      })}
    </Frame>
  );
}

/** Which component wears which micro interaction. */
export function MicroUses({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  return (
    <Frame head={[t.behavior, t.components]}>
      {MICRO_USES.map((row) => (
        <tr key={row.behavior} className="border-t border-border align-top">
          <th scope="row" className="px-4 py-3 text-start font-normal">
            <code dir="ltr" className="text-xs font-medium">
              {row.behavior}
            </code>
          </th>
          <td className="px-4 py-3">
            {row.uses.length === 0 ? (
              <span className="text-muted-foreground">—</span>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {row.uses.map((use) => (
                  <li key={`${use.component}:${use.part[0]}`} className="text-xs">
                    <ComponentLink locale={locale} component={use.component} />
                    <span className="text-muted-foreground"> · {pick(use.part, locale)}</span>
                  </li>
                ))}
              </ul>
            )}
          </td>
        </tr>
      ))}
    </Frame>
  );
}

/** The tokens of the morph, each with its value and a button to copy it. */
export function MorphTokens({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  return (
    <Frame head={[t.token, t.value, t.use]}>
      {MORPH_TOKENS.map((row) => (
        <tr key={row.token} className="border-t border-border align-top">
          <th scope="row" className="px-4 py-3 text-start font-normal">
            <Token name={row.token} locale={locale} />
          </th>
          <td className="px-4 py-3">
            <code dir="ltr" className="text-xs">
              {foundationToken(row.token)}
            </code>
          </td>
          <td className="px-4 py-3 text-muted-foreground">{pick(row.use, locale)}</td>
        </tr>
      ))}
    </Frame>
  );
}

/** Which component morphs, and what it is made of. */
export function MorphUses({ locale }: { locale: Locale }) {
  const t = MICRO_PAGE[locale];
  return (
    <Frame head={[t.components, t.behavior, t.use]}>
      {MORPH_USES.map((row) => (
        <tr key={row.component} className="border-t border-border align-top">
          <th scope="row" className="px-4 py-3 text-start font-normal">
            <ComponentLink locale={locale} component={row.component} />
          </th>
          <td className="px-4 py-3">{pick(row.change, locale)}</td>
          <td className="px-4 py-3 text-muted-foreground">{pick(row.made, locale)}</td>
        </tr>
      ))}
    </Frame>
  );
}
