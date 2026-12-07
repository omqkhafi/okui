// SPDX-License-Identifier: Apache-2.0
import { exampleSource, loadExample } from "../../_lib/examples";
import type { Locale } from "../../_lib/locale";
import { CodeBlock } from "./code-block";
import { PreviewStage } from "./preview-stage";

const COLLAPSE_AFTER = 14;

// Runs an example live and shows the source of the same file. `name` is "<item>/<name>".
export async function ComponentPreview({ name, locale }: { name: string; locale: Locale }) {
  const Example = await loadExample(name);
  const source = exampleSource(name);
  return (
    <PreviewStage
      locale={locale}
      name={name}
      collapsible={source.split("\n").length > COLLAPSE_AFTER}
      preview={<Example />}
      code={
        <CodeBlock code={source} lang="tsx" title={`${name.split("/")[1]}.tsx`} locale={locale} />
      }
    />
  );
}
