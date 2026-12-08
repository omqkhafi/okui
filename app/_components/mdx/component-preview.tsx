// SPDX-License-Identifier: Apache-2.0
import { exampleFile, exampleSource } from "../../_lib/examples";
import type { Locale } from "../../_lib/locale";
import { CodeBlock } from "./code-block";
import { LazyExample } from "./lazy-example";
import { PreviewStage } from "./preview-stage";

const COLLAPSE_AFTER = 14;

// Runs an example live and shows the source of the same file. `name` is "<item>/<name>".
export function ComponentPreview({ name, locale }: { name: string; locale: Locale }) {
  const source = exampleSource(name, locale);
  return (
    <PreviewStage
      locale={locale}
      name={name}
      collapsible={source.split("\n").length > COLLAPSE_AFTER}
      preview={<LazyExample name={name} locale={locale} />}
      code={
        <CodeBlock
          code={source}
          lang="tsx"
          title={exampleFile(name, locale).split("/")[1]}
          locale={locale}
        />
      }
    />
  );
}
