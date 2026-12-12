// SPDX-License-Identifier: Apache-2.0
import { IntentLink as Link } from "./intent-link";

import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { EditIcon } from "@/lib/okui/icons/edit";

import type { Page } from "../../_lib/content";
import { localePath } from "../../_lib/locale";
import { pageToMarkdown } from "../../_lib/markdown";
import { siteMessages } from "../../_lib/messages";
import { pageJsonLd } from "../../_lib/jsonld";
import { getNeighbours } from "../../_lib/nav";
import { REPO_BRANCH, REPO_URL } from "../../_lib/site";
import { CONTROL_ICON } from "../control";
import { CopyButton } from "../copy-button";
import { JsonLd } from "../json-ld";
import { PageContent } from "../mdx/page-content";
import { StatusBadge } from "../status-badge";
import { ScrollKeeper } from "./scroll-keeper";
import { SidebarNav } from "./sidebar";
import { SiteFrame } from "./site-frame";
import { TableOfContents } from "./toc";

// The three-column layout of every documentation page: navigation, content, on this page.
export function DocPage({ page }: { page: Page }) {
  const { locale } = page;
  const m = siteMessages[locale];
  const { previous, next } = getNeighbours(locale, page.path);
  // One element, drawn in the column and in the header's drawer, so it is sent to the browser once.
  const nav = <SidebarNav locale={locale} current={page.path} label={m.docsNav} />;
  return (
    <SiteFrame locale={locale} current={page.path} nav={nav}>
      <JsonLd data={pageJsonLd(page)} />
      <div className="docs">
        <div className="docs-sidebar">
          <ScrollKeeper className="docs-sidebar-scroll">{nav}</ScrollKeeper>
        </div>

        <article className="docs-content">
          <header className="page-header">
            <div className="page-heading">
              <div className="page-title">
                <h1 className="ok-text">{page.title}</h1>
                {page.status ? <StatusBadge locale={locale} status={page.status} /> : null}
              </div>
              <p className="page-lead">{page.description}</p>
            </div>
            <div className="page-actions">
              <CopyButton
                text={pageToMarkdown(page)}
                label={m.copyPage}
                done={m.copiedPage}
                failed={m.copyFailed}
                variant="text"
              />
              <a
                className={CONTROL_ICON}
                href={`${REPO_URL}/edit/${REPO_BRANCH}/${page.file}`}
                aria-label={m.editOnGithub}
                title={m.editOnGithub}
              >
                <Icon icon={EditIcon} />
              </a>
              {previous ? (
                <Link
                  href={localePath(locale, previous.path)}
                  className={CONTROL_ICON}
                  aria-label={`${m.previous}: ${previous.title}`}
                  title={previous.title}
                >
                  <Icon icon={ChevronLeftIcon} className="rtl-flip" />
                </Link>
              ) : null}
              {next ? (
                <Link
                  href={localePath(locale, next.path)}
                  className={CONTROL_ICON}
                  aria-label={`${m.next}: ${next.title}`}
                  title={next.title}
                >
                  <Icon icon={ChevronRightIcon} className="rtl-flip" />
                </Link>
              ) : null}
            </div>
          </header>

          <div className="prose ok-text">
            <PageContent page={page} />
          </div>

          <footer className="page-footer">
            <nav aria-label={m.pagination} className="pager">
              {previous ? (
                <Link
                  href={localePath(locale, previous.path)}
                  rel="prev"
                  className="pager-link ok-focus-ring ok-hover"
                  data-side="previous"
                >
                  <Icon icon={ChevronLeftIcon} />
                  <span>
                    <span className="pager-label">{m.previous}</span>
                    <span className="pager-title">{previous.title}</span>
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  href={localePath(locale, next.path)}
                  rel="next"
                  className="pager-link ok-focus-ring ok-hover"
                  data-side="next"
                >
                  <span>
                    <span className="pager-label">{m.next}</span>
                    <span className="pager-title">{next.title}</span>
                  </span>
                  <Icon icon={ChevronRightIcon} />
                </Link>
              ) : null}
            </nav>
          </footer>
        </article>

        <div className="docs-toc">
          {page.headings.length > 0 ? (
            <TableOfContents label={m.onThisPage} headings={page.headings} />
          ) : null}
        </div>
      </div>
    </SiteFrame>
  );
}
