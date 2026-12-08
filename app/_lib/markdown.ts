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
import { PLANNED, plannedItems } from "./planned";
import { getInstallPlan } from "./registry-files";
import { getReadingOrder } from "./nav";
import { siteMessages } from "./messages";

const CLI = "bunx --bun shadcn@latest add";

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
const link = (label: string, url: string, tail = ""): Block[] => [
  {
    type: "paragraph",
    children: [
      { type: "link", url, children: [{ type: "text", value: label }] },
      ...(tail ? [{ type: "text" as const, value: tail }] : []),
    ],
  },
];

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
      const item = attribute(node, "item");
      const plan = getInstallPlan(item);
      return [
        code(`${CLI} @okui/${item}`, "bash"),
        text(`${m.manual}: ${m.copyFiles}.`),
        list(plan.files.map((file) => [text(`${file.target} (${file.lines} ${m.lines})`)])),
      ];
    }
    case "FileList":
      return [
        list(
          getInstallPlan(attribute(node, "item")).files.map((file) => [
            text(`${file.target} (${file.lines} ${m.lines})`),
          ]),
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
      return PLANNED.length > 0
        ? [list(plannedItems(locale).map((item) => [text(item.title)]))]
        : [];
    case "Related":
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

export function pageToMarkdown(page: Page): string {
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
