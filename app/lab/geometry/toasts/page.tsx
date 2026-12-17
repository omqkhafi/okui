// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Toasts } from "./toasts";

export const metadata: Metadata = { title: "Toast surfaces" };

export default async function Page({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  return <Toasts lang={lang === "ar" ? "ar" : "en"} />;
}
