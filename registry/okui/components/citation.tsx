// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/okui/popover";
import { useMessages } from "@/hooks/okui/use-messages";
import { ArrowUpRightIcon } from "@/lib/okui/icons/arrow-up-right";
import { cn } from "@/lib/utils";

// Where a claim in an answer comes from, written in the sentence: a small button with the name of the
// site, and "+2" when more than one source backs the claim, which opens a card with each source's
// title, site and a line of what it says. It is pressed, focused or rested on, so touch and keyboard
// lose nothing. It fetches nothing: no icons from the sites, no previews. Addresses that are not
// http or https are shown as text and never as a link.

type CitationSource = {
  /** The address of the page. Only `http` and `https` become links. */
  url: string;
  /** The title of the page. Without one the card shows the site's name. */
  title?: string;
  /** A line of what the page says, such as the passage the claim rests on. */
  description?: string;
};

type CitationProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The sources behind the claim. The same address twice is listed once. */
  sources: readonly CitationSource[];
  /** Replaces the name on the button, such as a number: `1`. The card is the same. */
  label?: React.ReactNode;
  /** Opens the card when the pointer rests on the button. Pressing it always opens it. */
  openOnHover?: boolean;
};

/** The site of an address, without `www.`; the address itself when it is not one. */
function siteOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "") || url;
  } catch {
    return url;
  }
}

/** The address when it is `http` or `https`, otherwise nothing. */
function linkOf(url: string): string | undefined {
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}

/**
 * A source written in the sentence. Put it right after the claim it backs, inside the text:
 * `...in 2019. <Citation sources={[...]} />` The button names the site (and "+2" for more), the card
 * lists each source with its title, site and a line of what it says.
 */
function Citation({ sources, label, openOnHover = true, className, ...props }: CitationProps) {
  const messages = useMessages();
  const unique = sources.filter(
    (source, at) => sources.findIndex((other) => other.url === source.url) === at,
  );
  if (unique.length === 0) return null;
  const names = unique.map((source) => siteOf(source.url));
  const first = names[0];
  const extra = unique.length - 1;
  return (
    <span
      data-slot="citation"
      className={cn("mx-0.5 inline-block align-baseline", className)}
      {...props}
    >
      <Popover openOnHover={openOnHover} delay={200} closeDelay={150}>
        <PopoverTrigger
          render={
            <Button
              variant="secondary"
              size="xs"
              agentConfirm={false}
              aria-label={`${messages.citation.heading(unique.length)}: ${names.join(", ")}`}
              className="h-5 max-w-40 gap-1 px-1.5 align-baseline text-xs font-normal"
            />
          }
        >
          <span aria-hidden className="min-w-0 truncate" dir="auto">
            {label ?? first}
          </span>
          {label === undefined && extra > 0 ? (
            <span aria-hidden className="shrink-0 tabular-nums text-muted-foreground">
              {messages.citation.more(extra)}
            </span>
          ) : null}
        </PopoverTrigger>
        {/* A Citation sits inside a paragraph, and a popup renders in place, so everything in the card
            is a phrasing element made to look like a block: a div or a heading would break the paragraph. */}
        <PopoverContent
          render={<span />}
          aria-label={messages.citation.heading(unique.length)}
          className="block w-80"
          align="start"
        >
          <span className="mb-2 block text-base leading-snug font-semibold">
            {messages.citation.heading(unique.length)}
          </span>
          <span role="list" className="flex flex-col gap-3">
            {unique.map((source, at) => {
              const href = linkOf(source.url);
              const title = source.title || names[at];
              return (
                <span
                  key={source.url}
                  role="listitem"
                  data-slot="citation-source"
                  className="flex min-w-0 flex-col gap-0.5"
                >
                  {href ? (
                    <Button
                      variant="link"
                      size="xs"
                      agentConfirm={false}
                      className="h-auto min-w-0 justify-start p-0 text-start font-medium whitespace-normal"
                      render={<a href={href} target="_blank" rel="noopener noreferrer" />}
                    >
                      <span dir="auto" className="min-w-0">
                        {title}
                      </span>
                      <Icon icon={ArrowUpRightIcon} aria-hidden className="size-3.5 shrink-0" />
                      <span className="sr-only">{messages.citation.opensInNewTab}</span>
                    </Button>
                  ) : (
                    <span dir="auto" className="block min-w-0 text-sm font-medium">
                      {title}
                    </span>
                  )}
                  <span
                    dir="ltr"
                    className="ok-text block truncate text-start text-xs text-muted-foreground"
                  >
                    {names[at]}
                  </span>
                  {source.description ? (
                    <span
                      dir="auto"
                      className="ok-text line-clamp-3 block text-sm leading-5 text-muted-foreground"
                    >
                      {source.description}
                    </span>
                  ) : null}
                </span>
              );
            })}
          </span>
        </PopoverContent>
      </Popover>
    </span>
  );
}

export { Citation, linkOf, siteOf };
export type { CitationProps, CitationSource };
