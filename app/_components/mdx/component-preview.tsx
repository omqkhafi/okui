// SPDX-License-Identifier: Apache-2.0
import { exampleFile, exampleHasOutcome, exampleSource } from "../../_lib/examples";
import type { Locale } from "../../_lib/locale";
import { CodeBlock } from "./code-block";
import { StageOutcome } from "./stage-outcome";
import { LazyExample } from "./lazy-example";
import { PreviewStage } from "./preview-stage";

const COLLAPSE_AFTER = 14;

const SWITCHES = /^(switch|toggle|checkbox|radio|slider)/;
const LISTS = /(list|table|menu|tabs|accordion|tree|breadcrumb|pagination|command)/;

// The placeholder drawn while the example waits: a bar for a field or a button, a pill for a switch,
// a few bars for a list. Only a hint of the shape; it never has to be exact.
function skeletonOf(item: string): "bar" | "pill" | "list" {
  if (SWITCHES.test(item)) return "pill";
  if (LISTS.test(item)) return "list";
  return "bar";
}

// The examples whose subject is the colors themselves: the switch would override what they show.
const COLOR_EXAMPLES = /\/(palette|theme|custom-colors)$/;

// The parts of a chart that have their own examples.
const CHART_PARTS = /^(chart(-.+)?|background|patterns|dither)$/;

// Every chart example has the System | Custom switch, except the ones about colors.
function hasColorSwitch(item: string, name: string): boolean {
  return (item.endsWith("-chart") || CHART_PARTS.test(item)) && !COLOR_EXAMPLES.test(name);
}

// Examples that draw a scene of their own, a sky or a map, fill the canvas edge to edge. A map with a
// card or words around it keeps the canvas's padding.
const FULL_VIEW =
  /^(line-chart\/(sky|aurora)$|choropleth-chart\/(?!analytics|interactive|in-card))/;

// Runs an example live and shows the source of the same file. `name` is "<item>/<name>".
export function ComponentPreview({
  name,
  locale,
  subject,
}: {
  name: string;
  locale: Locale;
  /** The page's own title, the component as the page calls it. */
  subject: string;
}) {
  const source = exampleSource(name, locale);
  const item = name.split("/")[0]!;
  return (
    <PreviewStage
      locale={locale}
      subject={subject}
      skeleton={skeletonOf(item)}
      title={exampleFile(name, locale).split("/")[1]!}
      colorSwitch={hasColorSwitch(item, name)}
      fullView={FULL_VIEW.test(name)}
      preview={<LazyExample name={name} locale={locale} />}
      code={
        <CodeBlock
          code={source}
          lang="tsx"
          title={exampleFile(name, locale).split("/")[1]!}
          maxLines={COLLAPSE_AFTER}
          foldable
          footer={
            exampleHasOutcome(name, locale) ? (
              <StageOutcome locale={locale} title={exampleFile(name, locale).split("/")[1]!} />
            ) : undefined
          }
          panel
          className="my-0"
        />
      }
    />
  );
}
