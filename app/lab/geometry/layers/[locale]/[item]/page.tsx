// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LazyExample } from "../../../../../_components/mdx/lazy-example";
import { LAYER_LOCALES, layerExamples, layerItems, type LayerLocale } from "../../examples";

export const metadata: Metadata = { title: "Layers: examples" };
export const dynamicParams = false;

export function generateStaticParams() {
  return LAYER_LOCALES.flatMap((locale) =>
    layerItems()
      .filter((item) => layerExamples(item, locale).length > 0)
      .map((item) => ({ locale, item })),
  );
}

// Every docs example of an item, each in a frame like the docs' preview stage (padded, on the page
// surface), so the geometry spec can walk its DOM against the layer rules of docs/design-system.md.
// The frame is the page level: its own background is not a layer.
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; item: string }>;
}) {
  const { locale, item } = await params;
  if (!(LAYER_LOCALES as readonly string[]).includes(locale)) notFound();
  const names = layerExamples(item, locale as LayerLocale);
  if (names.length === 0) notFound();
  return (
    <main
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="flex flex-col gap-6 p-6"
      data-layers-item={item}
    >
      {names.map((name) => (
        <section
          key={name}
          data-layers-frame={`${item}/${name}${locale === "ar" ? ".ar" : ""}`}
          className="flex min-h-24 items-start justify-center p-6"
        >
          <LazyExample name={`${item}/${name}`} locale={locale as LayerLocale} />
        </section>
      ))}
    </main>
  );
}
