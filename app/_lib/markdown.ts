// SPDX-License-Identifier: Apache-2.0
// The one function that turns a page into plain Markdown, JSX components replaced by their
// Markdown equivalents. "Copy page" uses it now; llms.txt and Markdown twins will use it later.
import type { BlockContent, DefinitionContent, Nodes, Paragraph, Root, RootContent } from "mdast";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import { gfmToMarkdown } from "mdast-util-gfm";
import { toMarkdown } from "mdast-util-to-markdown";

import { getPageByPath, type Page } from "./content";
import { exampleFile, exampleSource } from "./examples";
import { localePath } from "./locale";
import { plannedItems } from "./planned";
import { getInstallPlan, type InstallFile } from "./registry-files";
import { ICONS_DIR, iconOfItem, splitIconFiles } from "./icon-items";
import { iconGroupRows } from "./icon-set";
import { getReadingOrder } from "./nav";
import { siteMessages, type SiteMessages } from "./messages";
import { INSTALL_COMMAND, installToken, SHADCN_RUN } from "./site";
import { partNames, type ColorsPart } from "./colors-page";
import { TAILWIND_STEPS, paletteScale, type PaletteGroup } from "./palettes";
import { toOklchString } from "./color";
import { DEFAULT_CHOICE, generateTheme } from "./theme-gen";
import { SOUND_GROUPS, SOUND_LABELS, SOUND_PAGE } from "./sound-labels";
import {
  LIT_TOKENS,
  SHADOW_LEVELS,
  SHADOW_PAGE,
  SHADOW_RUNGS,
  layerSummary,
  shadowLayers,
} from "./shadows";
import { TOKEN_GROUPS } from "./theme-token-groups";
import { MICRO_LABELS, MICRO_PAGE, MICRO_USES, MORPH_TOKENS, MORPH_USES, pick } from "./micro-page";
import { curveLabel, foundationToken } from "./micro-tokens";
import { MICRO } from "@/lib/okui/micro";
import { sounds } from "@/lib/okui/sounds";

function attribute(node: MdxJsxFlowElement, name: string): string {
  const found = node.attributes.find(
    (entry) => entry.type === "mdxJsxAttribute" && entry.name === name,
  );
  return found && typeof found.value === "string" ? found.value : "";
}

type Block = BlockContent | DefinitionContent;

const text = (value: string): Paragraph => ({
  type: "paragraph",
  children: [{ type: "text", value }],
});
const code = (value: string, lang: string, meta?: string): RootContent => ({
  type: "code",
  lang,
  meta: meta ?? null,
  value,
});
const list = (items: Block[][]): RootContent => ({
  type: "list",
  ordered: false,
  spread: false,
  children: items.map((children) => ({ type: "listItem", spread: false, children })),
});
const table = (rows: string[][]): RootContent => ({
  type: "table",
  align: rows[0]!.map(() => null),
  children: rows.map((cells) => ({
    type: "tableRow",
    children: cells.map((value) => ({
      type: "tableCell",
      children: [{ type: "text", value }],
    })),
  })),
});
const link = (label: string, url: string, tail = ""): Block[] => [
  {
    type: "paragraph",
    children: [
      { type: "link", url, children: [{ type: "text", value: label }] },
      ...(tail ? [{ type: "text" as const, value: tail }] : []),
    ],
  },
];

// The files of an install, one line each, with the icon modules together on one.
function fileLines(files: InstallFile[], m: SiteMessages): string[] {
  const { icons, rest } = splitIconFiles(files);
  const lines = rest.map((file) => `${file.target} (${file.lines} ${m.lines})`);
  if (icons.length > 0) {
    const names = icons.map((file) => iconOfItem(file.item)).join(", ");
    lines.push(`${ICONS_DIR} ${m.iconFiles}: ${icons.length} (${names})`);
  }
  return lines;
}

// One rule per component. A component without a rule fails the export, so a new one cannot ship
// without saying what it is in Markdown.
function replacement(node: MdxJsxFlowElement, page: Page): RootContent[] {
  const { locale } = page;
  const m = siteMessages[locale];
  switch (node.name) {
    case "ComponentPreview": {
      const name = attribute(node, "name");
      return [
        code(
          exampleSource(name, locale).trimEnd(),
          "tsx",
          `title="content/examples/${exampleFile(name, locale)}"`,
        ),
      ];
    }
    case "InstallBlock": {
      const items = attribute(node, "items");
      const names = items ? items.split(",").map((name) => name.trim()) : [attribute(node, "item")];
      const files = names.flatMap((name) => getInstallPlan(name).files);
      return [
        code(`${INSTALL_COMMAND} ${names.map(installToken).join(" ")}`, "bash"),
        text(`${m.manual}: ${m.copyFiles}.`),
        list(fileLines(files, m).map((line) => [text(line)])),
      ];
    }
    case "CommandBlock":
      return [code(`${SHADCN_RUN} ${attribute(node, "command")}`, "bash")];
    case "FileList":
      return [
        list(
          fileLines(getInstallPlan(attribute(node, "item")).files, m).map((line) => [text(line)]),
        ),
      ];
    case "Callout": {
      const title = attribute(node, "title");
      return [
        {
          type: "blockquote",
          children: [
            ...(title
              ? [
                  {
                    type: "paragraph" as const,
                    children: [
                      {
                        type: "strong" as const,
                        children: [{ type: "text" as const, value: title }],
                      },
                    ],
                  },
                ]
              : []),
            ...(node.children as Block[]),
          ],
        },
      ];
    }
    case "Steps":
    case "PropsTable":
      return node.children as RootContent[];
    // Interactive: the page's own text says what it does, and the data is in the tables.
    case "ColorPalettes": {
      const names = partNames(attribute(node, "group") as ColorsPart | PaletteGroup);
      return [
        table([
          ["", ...TAILWIND_STEPS.map(String)],
          ...names.map((name) => [
            name,
            ...TAILWIND_STEPS.map((step) => toOklchString(paletteScale(name)[step])),
          ]),
        ]),
      ];
    }
    case "IconGroups": {
      const t = m.iconsPage;
      return [
        table([
          [t.groups, t.item, t.iconCount],
          ...iconGroupRows(locale).map((group) => [group.name, group.token, String(group.count)]),
        ]),
      ];
    }
    case "ThemeTokens": {
      const group = attribute(node, "group") as keyof typeof TOKEN_GROUPS;
      const theme = generateTheme(DEFAULT_CHOICE);
      const uses = m.themes.tokens.uses as Record<string, string>;
      return [
        table([
          [m.themes.tokens.token, m.themes.tokens.light, m.themes.tokens.dark, m.themes.tokens.use],
          ...TOKEN_GROUPS[group].map((name) => [
            name,
            theme.light[name] ?? "",
            theme.dark[name] ?? "",
            uses[name] ?? "",
          ]),
        ]),
      ];
    }
    case "SoundLibrary": {
      // The cards play sounds, which a text twin cannot: it lists each one with its code.
      const index = locale === "ar" ? 1 : 0;
      return SOUND_GROUPS.flatMap((group) => [
        {
          type: "heading" as const,
          depth: 3 as const,
          children: [{ type: "text" as const, value: group.title[index] }],
        },
        table([
          [...SOUND_PAGE[locale].columns],
          ...group.sounds.map((name) => [
            SOUND_LABELS[name].name[index],
            `sounds.${name}.play()`,
            SOUND_LABELS[name].use[index],
            `${Math.round(sounds[name].duration * 1000)} ms`,
          ]),
        ]),
      ]);
    }
    // The labs are things to try; the tables beside them say the same in words.
    case "MicroLab":
    case "MorphLab":
    case "MorphSequence":
      return [];
    case "MicroTable": {
      const t = MICRO_PAGE[locale];
      return [
        table([
          [t.name, t.use, t.length, t.curve, t.reduced, t.direction],
          ...MICRO.map((entry) => {
            const curve = curveLabel(entry.curve);
            return [
              `${entry.name} (${pick(MICRO_LABELS[entry.name].name, locale)})`,
              entry.use,
              `${entry.band === "instant" ? 0 : entry.ms} ms${entry.token === "none" ? "" : `, ${entry.token}`}`,
              curve.token ?? curve.word ?? "-",
              pick(MICRO_LABELS[entry.name].reduced, locale),
              entry.direction === "along-the-line" ? t.flips : t.fixed,
            ];
          }),
        ]),
      ];
    }
    case "MicroUses": {
      const t = MICRO_PAGE[locale];
      return [
        table([
          [t.behavior, t.components],
          ...MICRO_USES.map((row) => [
            row.behavior,
            row.uses.map((use) => `${use.component}: ${pick(use.part, locale)}`).join("; ") || "-",
          ]),
        ]),
      ];
    }
    case "MorphTokens": {
      const t = MICRO_PAGE[locale];
      return [
        table([
          [t.token, t.value, t.use],
          ...MORPH_TOKENS.map((row) => [
            row.token,
            foundationToken(row.token),
            pick(row.use, locale),
          ]),
        ]),
      ];
    }
    case "MorphUses": {
      const t = MICRO_PAGE[locale];
      return [
        table([
          [t.components, t.behavior, t.use],
          ...MORPH_USES.map((row) => [
            row.component,
            pick(row.change, locale),
            pick(row.made, locale),
          ]),
        ]),
      ];
    }
    // The live scale and the layer by layer view are pictures; the tables beside them say the same.
    case "ShadowScale":
    case "ShadowLayers":
      return [];
    case "ShadowTokens": {
      const t = SHADOW_PAGE[locale];
      return [
        table([
          [t.token, t.class, t.layers],
          ...SHADOW_RUNGS.map((rung) => [
            `--ok-shadow-${rung}`,
            `shadow-${rung}`,
            shadowLayers(rung)
              .map((layer) => layerSummary(layer))
              .join("; "),
          ]),
          ...LIT_TOKENS.map((lit) => [
            lit.token,
            lit.className,
            lit.layers[locale === "ar" ? 1 : 0],
          ]),
        ]),
      ];
    }
    case "ShadowUses": {
      const t = SHADOW_PAGE[locale];
      const index = locale === "ar" ? 1 : 0;
      return [
        table([
          [t.level, t.use, t.components],
          ...SHADOW_LEVELS.map((level) => [
            `shadow-${level.rung} (${level.name[index]})`,
            level.use[index],
            level.uses.map((use) => `${use.component}: ${use.part[index]}`).join("; ") || "-",
          ]),
        ]),
      ];
    }
    case "SectionPages":
      return [
        list(
          getReadingOrder(locale)
            .filter((entry) => entry.group === attribute(node, "group") && entry.kind !== "index")
            .map((entry) =>
              link(entry.title, localePath(locale, entry.path), `: ${entry.description}`),
            ),
        ),
      ];
    case "PlannedList":
      return [list(plannedItems(locale).map((item) => [text(item.title)]))];
    case "Related":
    case "ObjectCards":
      return [
        list(
          attribute(node, "to")
            .split(",")
            .flatMap((path) => {
              const related = getPageByPath(locale, path);
              return related
                ? [
                    link(
                      related.title,
                      localePath(locale, related.path),
                      `: ${related.description}`,
                    ),
                  ]
                : [];
            }),
        ),
      ];
    default:
      throw new Error(`${page.file}: <${node.name}> has no Markdown form; add one in markdown.ts`);
  }
}

function transform(node: Nodes, page: Page): void {
  if (!("children" in node)) return;
  const children = node.children as RootContent[];
  for (let i = 0; i < children.length; i++) {
    const child = children[i]!;
    if (child.type === "mdxJsxFlowElement") {
      // The replacement can hold components too, for example a Callout around a Steps.
      const next = replacement(child, page);
      children.splice(i, 1, ...next);
      i--;
    } else if (child.type === "mdxJsxTextElement") {
      children.splice(i, 1, ...(child.children as RootContent[]));
      i--;
    } else if (
      child.type === "mdxFlowExpression" ||
      child.type === "mdxTextExpression" ||
      child.type === "mdxjsEsm"
    ) {
      children.splice(i, 1);
      i--;
    } else {
      transform(child, page);
    }
  }
}

const converted = new WeakMap<Page, string>();

// The twin, llms-full.txt and "Copy page" all ask for the same page; convert it once. Pages are
// cached outside development, so the same object comes back.
export function pageToMarkdown(page: Page): string {
  let markdown = converted.get(page);
  if (markdown === undefined) {
    markdown = convert(page);
    converted.set(page, markdown);
  }
  return markdown;
}

function convert(page: Page): string {
  const tree = structuredClone(page.tree) as Root;
  transform(tree, page);
  tree.children = [
    { type: "heading", depth: 1, children: [{ type: "text", value: page.title }] },
    text(page.description),
    ...tree.children,
  ];
  return toMarkdown(tree, {
    extensions: [gfmToMarkdown()],
    bullet: "-",
    fences: true,
    rule: "-",
    listItemIndent: "one",
    emphasis: "*",
  }).trimEnd();
}
