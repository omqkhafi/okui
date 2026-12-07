// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";

import type { Locale } from "../../_lib/locale";

// The tiles are only on the home page, so their code is a chunk of its own. They are still
// rendered on the server, so the page is complete before the chunk arrives.
const Playground = dynamic(() => import("./play").then((module) => module.Playground));

export function LazyPlayground({ locale }: { locale: Locale }) {
  return <Playground locale={locale} />;
}
