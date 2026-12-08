// SPDX-License-Identifier: Apache-2.0
"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import { assertExampleName } from "../../_lib/example-name";
import type { Locale } from "../../_lib/locale";

type ExampleModule = { examples: Record<string, ComponentType> };

const loaded = new Map<string, ComponentType>();

function exampleComponent(name: string, locale: Locale): ComponentType {
  const key = `${locale}:${name}`;
  let Example = loaded.get(key);
  if (!Example) {
    const [item, example] = name.split("/") as [string, string];
    // The Arabic index lists the Arabic twin of each example that has one, and the English file
    // of the rest, so a page loads one index and nothing of the other language.
    // Two literal patterns, one per language: the bundler resolves each as its own set of files.
    Example = dynamic(async () => {
      const index = (await (locale === "ar"
        ? import(`../../../content/examples/${item}/index.ar.ts`)
        : import(`../../../content/examples/${item}/index.ts`))) as ExampleModule;
      return index.examples[example]!;
    });
    loaded.set(key, Example);
  }
  return Example;
}

// Loads an example through the index of its item (content/examples/<item>/index.ts), so one page
// ships one chunk holding the examples of its item, and nothing from other items. One chunk per
// example repeated the shared code in every chunk and made the Button page heavier. The page
// route itself imports no example, and the example is still rendered on the server, so the
// preview is in the first HTML.
export function LazyExample({ name, locale }: { name: string; locale: Locale }) {
  assertExampleName(name);
  const Example = exampleComponent(name, locale);
  // The component is made once per name and cached, so its identity is stable across renders.
  // oxlint-disable-next-line react/static-components
  return <Example />;
}
