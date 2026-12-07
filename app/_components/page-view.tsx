// SPDX-License-Identifier: Apache-2.0
import Link from "next/link";

import { getSectionPages, type Page } from "../_lib/content";
import { localePath } from "../_lib/locale";
import { siteMessages } from "../_lib/messages";
import { InstallTabs } from "./install-tabs";
import { Markdown } from "./markdown";
import { PreviewFrame } from "./preview-frame";
import { PREVIEWS } from "./previews";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

// A list with a clear empty state, so no list is ever a blank gap.
export function ItemList({
  items,
  empty,
}: {
  items: { key: string; href?: string; title: string; description?: string }[];
  empty: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-(--ok-radius-surface) border border-dashed border-border p-4 text-sm text-muted-foreground">
        {empty}
      </p>
    );
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.key} className="rounded-(--ok-radius-surface) border border-border">
          {item.href ? (
            <Link
              href={item.href}
              className="ok-focus-ring ok-hover block rounded-(--ok-radius-surface) p-4"
            >
              <span className="font-medium">{item.title}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span>
            </Link>
          ) : (
            <div className="p-4 text-muted-foreground">
              <span className="font-medium">{item.title}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

// One template for every content page. A component page adds the live preview and the install
// block; an index page adds the list of the pages below it.
export function PageView({ page }: { page: Page }) {
  const { locale } = page;
  const m = siteMessages[locale];
  const preview = page.kind === "component" && page.preview ? PREVIEWS[page.preview] : undefined;
  const children = page.kind === "index" ? getSectionPages(locale, page.slug[0] ?? "") : [];

  return (
    <article>
      <h1 className={`font-semibold ${page.kind === "home" ? "text-4xl" : "text-3xl"}`}>
        {page.title}
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{page.description}</p>

      {preview && (
        <Section title={m.preview}>
          <PreviewFrame locale={locale} name={page.preview ?? ""}>
            {preview(locale)}
          </PreviewFrame>
        </Section>
      )}
      {page.kind === "component" && page.item && (
        <Section title={m.install}>
          <InstallTabs items={[`@okui/${page.item}`]} locale={locale} />
        </Section>
      )}

      <div className="mt-8">
        <Markdown tokens={page.tokens} locale={locale} />
      </div>

      {page.kind === "index" && (
        <>
          <Section title={m.available}>
            <ItemList
              empty={m.emptyList}
              items={children.map((child) => ({
                key: child.path,
                href: localePath(locale, child.path),
                title: child.title,
                description: child.description,
              }))}
            />
          </Section>
          {page.soon.length > 0 && (
            <Section title={m.comingSoon}>
              <p className="mb-3 text-sm text-muted-foreground">{m.comingSoonNote}</p>
              <ItemList
                empty={m.emptyList}
                items={page.soon.map((name) => ({ key: name, title: name }))}
              />
            </Section>
          )}
        </>
      )}
    </article>
  );
}
