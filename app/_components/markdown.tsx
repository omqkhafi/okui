// SPDX-License-Identifier: Apache-2.0
import { Marked, type Token, type TokensList } from "marked";
import type { ReactNode } from "react";

import { isToken, splitFence, splitHeading } from "../_lib/content";
import { localePath, type Locale } from "../_lib/locale";
import { InstallTabs } from "./install-tabs";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (char) => ESCAPES[char] ?? char);

function createMarked(locale: Locale) {
  return new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const { text, id } = splitHeading(inner);
        return `<h${depth}${id ? ` id="${id}"` : ""}>${text}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const { lang: language, title } = splitFence(lang);
        const caption = title ? `<figcaption>${escapeHtml(title)}</figcaption>` : "";
        return `<figure class="code-block">${caption}<pre dir="ltr" tabindex="0"><code${
          language ? ` class="language-${escapeHtml(language)}"` : ""
        }>${escapeHtml(text)}</code></pre></figure>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(localePath(locale, href))}"${titleAttr}>${text}</a>`;
      },
      // Content is ours; raw HTML in it is shown as text, never injected.
      html: ({ text }) => escapeHtml(text),
    },
  });
}

function withLinks(tokens: Token[], source: TokensList): TokensList {
  return Object.assign(tokens, { links: source.links });
}

// Renders lexed Markdown. A fence tagged `install` becomes the install tabs; everything else is
// plain HTML from the Markdown parser.
export function Markdown({ tokens, locale }: { tokens: TokensList; locale: Locale }) {
  const marked = createMarked(locale);
  const out: ReactNode[] = [];
  let run: Token[] = [];

  const flush = () => {
    if (run.length === 0) return;
    const html = marked
      .parser(withLinks(run, tokens))
      .replaceAll("<table>", '<div class="table-wrap" tabindex="0"><table>')
      .replaceAll("</table>", "</table></div>");
    out.push(<div key={out.length} dangerouslySetInnerHTML={{ __html: html }} />);
    run = [];
  };

  for (const token of tokens) {
    if (isToken(token, "code") && splitFence(token.lang).lang === "install") {
      flush();
      out.push(
        <InstallTabs key={out.length} items={token.text.trim().split(/\s+/)} locale={locale} />,
      );
    } else {
      run.push(token);
    }
  }
  flush();
  return <div className="prose-ok">{out}</div>;
}
