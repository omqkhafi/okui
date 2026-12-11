// SPDX-License-Identifier: Apache-2.0
import Link from "next/link";
import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";

import type { Page } from "../../_lib/content";
import { localePath } from "../../_lib/locale";
import { siteMessages } from "../../_lib/messages";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { ComponentPreview } from "./component-preview";
import { FileList } from "./file-list";
import { InstallBlock } from "./install-block";
import { ColorFormat, ColorPalettes } from "./color-palettes";
import { PlannedList, Related, SectionPages } from "./page-lists";
import { MicroLab } from "./micro-lab";
import { MicroTable, MicroUses, MorphTokens, MorphUses } from "./micro-tables";
import { MorphLab, MorphSequence } from "./morph-lab";
import { ShadowLayers, ShadowScale, ShadowTokens, ShadowUses } from "./shadow-scale";
import { SoundLibrary } from "./sound-library";
import { ThemeGenerator } from "./theme-generator";
import { ThemeTokens } from "./theme-tokens";
import { PropsTable } from "./props-table";
import { Steps } from "./steps";
import { Tabs } from "../tabs";

function Heading({
  as: Tag,
  id,
  children,
}: {
  as: "h2" | "h3" | "h4";
  id?: string;
  children?: ReactNode;
}) {
  return (
    <Tag id={id}>
      <a href={`#${id}`} className="anchor">
        {children}
      </a>
    </Tag>
  );
}

// The plain text of a node, for reading a table's header cells.
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

// A props table has the four columns prop, type, default, description (in either language). It is
// drawn as a card, with the description under the type. Any other table stays a plain table.
function isPropsTable(children: ReactNode): boolean {
  const head = Children.toArray(children).find(
    (child) => isValidElement(child) && child.type === "thead",
  );
  if (!isValidElement<{ children?: ReactNode }>(head)) return false;
  const row = Children.toArray(head.props.children)[0];
  if (!isValidElement<{ children?: ReactNode }>(row)) return false;
  const cells = Children.toArray(row.props.children).map(textOf);
  return cells.length === 4 && (cells[0] === "Prop" || cells[0] === "الخاصية");
}

// One part of a group of examples; <ExampleTabs> reads its props and shows it as a tab.
type ExampleTabProps = { id: string; label: string; children?: ReactNode };
function ExampleTab(_props: ExampleTabProps) {
  return null;
}

// A group of alternative examples as tabs. The tabs are named for the section they came from.
//
// A preview with an `option` (and a `group` that names the choice) is one answer to a second
// choice shown beside the tabs, like "With ring": each tab keeps its text and its other content,
// and shows the preview of the picked option. A tab with no preview for an option shows none.
type OptionProps = { option?: string; group?: string };

function ExampleTabs({ label, children }: { label: string; children?: ReactNode }) {
  const choices: string[] = [];
  const groups: string[] = [];
  const items = Children.toArray(children)
    .filter((child) => isValidElement<ExampleTabProps>(child))
    .map((child) => {
      const rest: ReactNode[] = [];
      const byOption: Record<string, ReactNode> = {};
      for (const node of Children.toArray(child.props.children)) {
        const props = isValidElement<OptionProps>(node) ? node.props : undefined;
        if (props?.option) {
          if (!choices.includes(props.option)) choices.push(props.option);
          if (props.group) groups.push(props.group);
          byOption[props.option] = node;
        } else {
          rest.push(node);
        }
      }
      return {
        id: child.props.id,
        label: child.props.label,
        panel: rest,
        byOption: choices.length ? byOption : undefined,
      };
    });
  return (
    <Tabs
      label={label}
      items={items}
      variant="pill"
      anchors
      className="example-tabs"
      options={
        choices.length
          ? {
              label: groups[0] ?? label,
              items: choices.map((choice) => ({ id: choice, label: choice })),
            }
          : undefined
      }
    />
  );
}

// The components MDX pages can use, bound to the locale of the page.
export function mdxComponents(page: Page) {
  const { locale } = page;
  return {
    h2: (props: ComponentProps<"h2">) => (
      <Heading as="h2" id={props.id}>
        {props.children}
      </Heading>
    ),
    h3: (props: ComponentProps<"h3">) => (
      <Heading as="h3" id={props.id}>
        {props.children}
      </Heading>
    ),
    h4: (props: ComponentProps<"h4">) => (
      <Heading as="h4" id={props.id}>
        {props.children}
      </Heading>
    ),
    a: ({ href = "", children }: ComponentProps<"a">) =>
      href.startsWith("/") ? (
        <Link href={localePath(locale, href)}>{children}</Link>
      ) : (
        <a href={href} {...(href.startsWith("#") ? {} : { rel: "noreferrer" })}>
          {children}
        </a>
      ),
    table: ({ children }: ComponentProps<"table">) => (
      <div
        className={isPropsTable(children) ? "table-wrap table-props" : "table-wrap"}
        tabIndex={0}
      >
        <table>{children}</table>
      </div>
    ),
    Callout,
    Steps,
    PropsTable,
    ExampleTabs,
    ExampleTab,
    CodeBlock: (props: Omit<ComponentProps<typeof CodeBlock>, "locale">) => (
      <CodeBlock {...props} locale={locale} />
    ),
    ComponentPreview: ({ name }: { name: string; option?: string; group?: string }) => (
      <ComponentPreview name={name} locale={locale} />
    ),
    InstallBlock: (props: Omit<ComponentProps<typeof InstallBlock>, "locale">) => (
      <InstallBlock {...props} locale={locale} />
    ),
    FileList: (props: { item: string }) => <FileList {...props} locale={locale} />,
    SectionPages: (props: { group: ComponentProps<typeof SectionPages>["group"] }) => (
      <SectionPages {...props} locale={locale} />
    ),
    Related: (props: { to: string }) => <Related {...props} locale={locale} />,
    PlannedList: () => <PlannedList locale={locale} />,
    SoundLibrary: () => <SoundLibrary locale={locale} />,
    MicroLab: () => <MicroLab locale={locale} />,
    MicroTable: () => <MicroTable locale={locale} />,
    MicroUses: () => <MicroUses locale={locale} />,
    MorphLab: () => <MorphLab locale={locale} />,
    MorphSequence: () => <MorphSequence locale={locale} />,
    MorphTokens: () => <MorphTokens locale={locale} />,
    MorphUses: () => <MorphUses locale={locale} />,
    ShadowScale: () => <ShadowScale locale={locale} />,
    ShadowLayers: () => <ShadowLayers locale={locale} />,
    ShadowTokens: () => <ShadowTokens locale={locale} />,
    ShadowUses: () => <ShadowUses locale={locale} />,
    ThemeGenerator: () => (
      <ThemeGenerator
        m={siteMessages[locale].themes.generator}
        labels={{
          copy: siteMessages[locale].copy,
          copied: siteMessages[locale].copied,
          failed: siteMessages[locale].copyFailed,
        }}
      />
    ),
    ColorFormat: () => <ColorFormat m={siteMessages[locale].themes.colors} />,
    ColorPalettes: (props: { group: ComponentProps<typeof ColorPalettes>["group"] }) => (
      <ColorPalettes {...props} m={siteMessages[locale].themes.colors} />
    ),
    ThemeTokens: (props: { group: ComponentProps<typeof ThemeTokens>["group"] }) => (
      <ThemeTokens {...props} m={siteMessages[locale].themes.tokens} />
    ),
  };
}
