// SPDX-License-Identifier: Apache-2.0
import { siteMessages } from "../../_lib/messages";
import type { Locale } from "../../_lib/locale";
import { highlight } from "../../_lib/highlight";
import { CopyButton } from "../copy-button";

// Highlighted on the server. The block is always LTR, also on Arabic pages. `lines` is a
// comma list of line numbers to mark, which the fence writes as {2,4-5}.
export async function CodeBlock({
  code,
  lang = "text",
  title,
  lines,
  locale,
  className,
}: {
  code: string;
  lang?: string;
  title?: string;
  lines?: string;
  locale: Locale;
  className?: string;
}) {
  const m = siteMessages[locale];
  const html = await highlight(code, lang, lines ? lines.split(",").map(Number) : []);
  const copy = (
    <CopyButton
      closest=".code-block"
      label={m.copyCode}
      done={m.copied}
      failed={m.copyFailed}
      className="size-8! min-h-8!"
    />
  );
  return (
    <figure dir="ltr" className={`code-block ${className ?? ""}`} data-lang={lang}>
      {title ? (
        <figcaption>
          <span>{title}</span>
          {copy}
        </figcaption>
      ) : (
        <div className="code-copy">{copy}</div>
      )}
      <div className="code-scroll" tabIndex={0} dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
