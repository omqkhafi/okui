// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Fixtures } from "./fixtures";

export const metadata: Metadata = { title: "Table family fixtures" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string; rows?: string }>;
}) {
  const { lang, rows } = await searchParams;
  return <Fixtures lang={lang === "ar" ? "ar" : "en"} rows={Number(rows) || 200} />;
}
