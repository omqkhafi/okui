// SPDX-License-Identifier: Apache-2.0
// The MDX pipeline: one parser and one list of remark plugins, used by the page renderer, the
// outline (headings), the search index and the Markdown export, so they can never disagree.
import type { Code, Heading, Root, RootContent } from "mdast";
import type { MdxJsxAttribute, MdxJsxFlowElement } from "mdast-util-mdx-jsx";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified, type Plugin } from "unified";
import { visit } from "unist-util-visit";
import { VFile } from "vfile";

import type { Locale } from "./locale";
import { siteMessages } from "./messages";
import { PLANNED } from "./planned";
import { textOf } from "./text";

// `tab` marks an h3 or h4 that the page shows as a tab of its section, not as a heading of its own.
export type OutlineHeading = { depth: 2 | 3 | 4; id: string; text: string; tab?: true };

declare module "vfile" {
  interface DataMap {
    headings: OutlineHeading[];
  }
}

// A heading ends with an MDX comment that names its anchor: `## Usage {/* #usage */}`. The id is
// the same in every locale, so a link to a section survives a language switch. A release in the
// Changelog is named by its version (`#0.1.0`, `#0.1.0-icons`), so an anchor may start with one.
const ID_COMMENT = /^\s*\/\*\s*#((?:[a-z]|\d+\.\d+\.\d+)[\w-]*)\s*\*\/\s*$/;

/** Read the anchor off a heading and remove the comment from it. */
function takeHeadingId(heading: Heading): string | undefined {
  const last = heading.children.at(-1) as { type: string; value?: string } | undefined;
  const id =
    last?.type === "mdxTextExpression" ? ID_COMMENT.exec(last.value ?? "")?.[1] : undefined;
  if (!id) return undefined;
  heading.children.pop();
  const tail = heading.children.at(-1);
  if (tail?.type === "text") tail.value = tail.value.trimEnd();
  return id;
}

// Gives every h2, h3 and h4 its id, and fails the build when one has none or two share one.
const remarkHeadingIds: Plugin<[], Root> = () => (tree, file) => {
  const seen = new Set<string>();
  const headings: OutlineHeading[] = [];
  visit(tree, "heading", (node) => {
    const id = takeHeadingId(node);
    if (node.depth === 1) throw new Error(`${file.path}: the page title is the only h1`);
    if (node.depth > 4) return;
    if (!id) throw new Error(`${file.path}: heading "${textOf(node)}" needs {/* #id */}`);
    if (seen.has(id)) throw new Error(`${file.path}: duplicate heading id "${id}"`);
    seen.add(id);
    node.data = { ...node.data, hProperties: { id } };
    headings.push({ depth: node.depth as 2 | 3 | 4, id, text: textOf(node) });
  });
  file.data.headings = headings;
};

/** A fence info string such as `tsx title="app/layout.tsx" {2,4-5}`. */
export function parseFenceMeta(meta: string | null | undefined): {
  title?: string;
  lines: number[];
} {
  const text = meta ?? "";
  const title = /title=(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(text);
  const lines: number[] = [];
  for (const part of (/\{([\d,\s-]+)\}/.exec(text)?.[1] ?? "").split(",")) {
    const [from, to = from] = part.trim().split("-").map(Number);
    if (from && to) for (let n = from; n <= to; n++) lines.push(n);
  }
  return { title: title ? (title[1] ?? title[2] ?? title[3]) : undefined, lines };
}

function attr(name: string, value: string): MdxJsxAttribute {
  return { type: "mdxJsxAttribute", name, value };
}

function jsx(name: string, attributes: Record<string, string | undefined> = {}): MdxJsxFlowElement {
  return {
    type: "mdxJsxFlowElement",
    name,
    attributes: Object.entries(attributes).flatMap(([key, value]) =>
      value === undefined ? [] : [attr(key, value)],
    ),
    children: [],
  };
}

// Turns every fence into <CodeBlock>, which highlights it on the server. Only for rendering: the
// outline and the Markdown export keep the plain `code` nodes.
const remarkCodeBlocks: Plugin<[], Root> = () => (tree) => {
  visit(tree, "code", (node: Code, index, parent) => {
    if (index === undefined || !parent) return;
    const { title, lines } = parseFenceMeta(node.meta);
    parent.children[index] = jsx("CodeBlock", {
      code: node.value,
      lang: node.lang ?? "text",
      title,
      lines: lines.length ? lines.join(",") : undefined,
    });
  });
};

/** What the page template needs to know about a page. */
export type TemplateOptions = {
  locale: Locale;
  kind: "home" | "doc" | "component" | "index" | "app";
  group: string;
  item?: string;
  example?: string;
  related: string[];
};

// A heading made by the template carries its anchor the same way an authored one does.
function templateHeading(text: string, id: string): Heading {
  return {
    type: "heading",
    depth: 2,
    children: [
      { type: "text", value: `${text} ` },
      { type: "mdxTextExpression", value: `/* #${id} */` },
    ],
  };
}

// The part of a page that is the same for every page of its kind: the preview stage and the
// install block of a component page, the page list of an index page, the related pages.
const remarkTemplate: Plugin<[TemplateOptions], Root> = (options) => (tree) => {
  const m = siteMessages[options.locale];
  const before: RootContent[] = [];
  const after: RootContent[] = [];
  if (options.kind === "component") {
    if (options.example) before.push(jsx("ComponentPreview", { name: options.example }));
    if (options.item) {
      before.push(
        templateHeading(m.installation, "installation"),
        jsx("InstallBlock", { item: options.item }),
      );
    }
  }
  if (options.kind === "index") {
    after.push(
      templateHeading(m.available, "available"),
      jsx("SectionPages", { group: options.group }),
    );
    if (options.group === "components" && PLANNED.length > 0) {
      after.push(templateHeading(m.comingSoon, "coming-soon"), jsx("PlannedList"));
    }
  }
  if (options.related.length > 0) {
    after.push(
      templateHeading(m.related, "related"),
      jsx("Related", { to: options.related.join(",") }),
    );
  }
  tree.children = [...before, ...tree.children, ...after];
};

type TabBlock = { heading: Heading; from: number; to: number };
type TabGroup = { from: number; to: number; label: string; blocks: TabBlock[] };

const isPreview = (node: RootContent) =>
  node.type === "mdxJsxFlowElement" && node.name === "ComponentPreview";

// Smart grouping: a section whose parts (h3 under an h2, or h4 under an h3) are each a live example
// is one set of alternatives, so the page shows them as tabs and not as a long run of headings. Two
// or more parts are needed, and every one must hold an example; a section with a FAQ or prose parts
// stays as it is. An h3 section that has h4 parts is a heading of its own, never a tab: that is how
// a section holds several separate groups of tabs.
function tabGroupsAt(tree: Root, depth: 3 | 4): TabGroup[] {
  const kids = tree.children;
  const groups: TabGroup[] = [];
  let label = "";
  let at = 0;
  while (at < kids.length) {
    const node = kids[at]!;
    if (node.type === "heading" && node.depth === depth - 1) label = textOf(node);
    if (!(node.type === "heading" && node.depth === depth)) {
      at++;
      continue;
    }
    // From this part to the end of its section: the parts, each ending where the next one starts.
    let end = at;
    while (end < kids.length) {
      const next = kids[end]!;
      if (next.type === "heading" && next.depth < depth) break;
      end++;
    }
    const blocks: TabBlock[] = [];
    for (let index = at; index < end; index++) {
      const child = kids[index]!;
      if (child.type === "heading" && child.depth === depth) {
        blocks.push({ heading: child, from: index, to: index + 1 });
      } else blocks.at(-1)!.to = index + 1;
    }
    const tabs = blocks.every((block) => kids.slice(block.from, block.to).some(isPreview));
    const nested = kids.slice(at, end).some((n) => n.type === "heading" && n.depth > depth);
    if (blocks.length >= 2 && tabs && !nested) groups.push({ from: at, to: end, label, blocks });
    at = end;
  }
  return groups;
}

const tabGroups = (tree: Root): TabGroup[] =>
  [...tabGroupsAt(tree, 3), ...tabGroupsAt(tree, 4)].sort((a, b) => a.from - b.from);

// Marks, in the outline, the headings that become tabs. The tree is left as it is, so the search
// index and the Markdown export still see every heading and every example.
const remarkTabFlags: Plugin<[], Root> = () => (tree, file) => {
  const ids = new Set(
    tabGroups(tree).flatMap((group) =>
      group.blocks.map(
        (block) => (block.heading.data?.hProperties as { id?: string } | undefined)?.id,
      ),
    ),
  );
  for (const heading of file.data.headings ?? []) if (ids.has(heading.id)) heading.tab = true;
};

// Wraps each group in <ExampleTabs>, one <ExampleTab> per part. The part keeps its h3 as its first
// child, so its anchor still exists; the page hides it and opens the tab for a link to it.
const remarkExampleTabs: Plugin<[], Root> = () => (tree) => {
  for (const group of tabGroups(tree).reverse()) {
    const tabs = jsx("ExampleTabs", { label: group.label });
    tabs.children = group.blocks.map((block) => {
      const { id } = block.heading.data!.hProperties as { id: string };
      const tab = jsx("ExampleTab", { id, label: textOf(block.heading) });
      tab.children = tree.children.slice(block.from, block.to) as never;
      return tab;
    }) as never;
    tree.children.splice(group.from, group.to - group.from, tabs);
  }
};

/** The remark plugins every use of a page's source shares. */
export function pagePlugins(options: TemplateOptions) {
  return [remarkGfm, [remarkTemplate, options], remarkHeadingIds, remarkTabFlags] as const;
}

/** The same, plus the plugins that only rendering needs. */
export function renderPlugins(options: TemplateOptions) {
  return [...pagePlugins(options), remarkExampleTabs, remarkCodeBlocks] as const;
}

/** The syntax tree of a page, template included, and its h2 and h3 headings. */
export function parseBody(
  body: string,
  path: string,
  options: TemplateOptions,
): { tree: Root; headings: OutlineHeading[] } {
  const processor = unified()
    .use(remarkParse)
    .use(remarkMdx)
    .use(pagePlugins(options) as never);
  const file = new VFile({ path, value: body });
  const tree = processor.runSync(processor.parse(file), file) as Root;
  return { tree, headings: file.data.headings ?? [] };
}
