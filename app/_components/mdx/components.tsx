// SPDX-License-Identifier: Apache-2.0
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import type { Page } from "../../_lib/content";
import { localePath } from "../../_lib/locale";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { ComponentPreview } from "./component-preview";
import { FileList } from "./file-list";
import { InstallBlock } from "./install-block";
import { PlannedList, Related, SectionPages } from "./page-lists";
import { PropsTable } from "./props-table";
import { Steps } from "./steps";

function Heading({
  as: Tag,
  id,
  children,
}: {
  as: "h2" | "h3";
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
    a: ({ href = "", children }: ComponentProps<"a">) =>
      href.startsWith("/") ? (
        <Link href={localePath(locale, href)}>{children}</Link>
      ) : (
        <a href={href} {...(href.startsWith("#") ? {} : { rel: "noreferrer" })}>
          {children}
        </a>
      ),
    table: ({ children }: ComponentProps<"table">) => (
      <div className="table-wrap" tabIndex={0}>
        <table>{children}</table>
      </div>
    ),
    Callout,
    Steps,
    PropsTable,
    CodeBlock: (props: Omit<ComponentProps<typeof CodeBlock>, "locale">) => (
      <CodeBlock {...props} locale={locale} />
    ),
    ComponentPreview: (props: { name: string }) => <ComponentPreview {...props} locale={locale} />,
    InstallBlock: (props: Omit<ComponentProps<typeof InstallBlock>, "locale">) => (
      <InstallBlock {...props} locale={locale} />
    ),
    FileList: (props: { item: string }) => <FileList {...props} locale={locale} />,
    SectionPages: (props: { group: ComponentProps<typeof SectionPages>["group"] }) => (
      <SectionPages {...props} locale={locale} />
    ),
    Related: (props: { to: string }) => <Related {...props} locale={locale} />,
    PlannedList: () => <PlannedList locale={locale} />,
  };
}
