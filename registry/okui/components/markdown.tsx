// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Code, type CodeProps } from "@/components/okui/code";
import { useMessages } from "@/hooks/okui/use-messages";
import {
  isExternalHref,
  parseMarkdown,
  type MarkdownAlign,
  type MarkdownBlock,
  type MarkdownInline,
} from "@/lib/okui/markdown";
import { cn } from "@/lib/utils";

// The reply of a model, drawn: Markdown that may still be arriving. It reads a common subset (see
// `lib/okui/markdown.ts`), never reads HTML, and leads only to safe addresses. Each block of text is
// its own direction (`dir="auto"`), so an Arabic paragraph, an English one and a list of either sit
// right in one reply; code is always left to right. Nothing is animated letter by letter: that cuts
// the joining of Arabic letters.

type MarkdownSize = "sm" | "default";

const SIZE: Record<MarkdownSize, string> = {
  sm: "text-sm leading-6",
  default: "text-base leading-7",
};

const HEADING: Record<number, string> = {
  1: "mt-2 text-2xl font-semibold",
  2: "mt-2 text-xl font-semibold",
  3: "mt-1 text-lg font-semibold",
  4: "text-base font-semibold",
  5: "text-sm font-semibold",
  6: "text-sm font-medium text-muted-foreground",
};

const ALIGN: Record<NonNullable<MarkdownAlign>, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

type Context = {
  streaming: boolean;
  codeProps?: Omit<CodeProps, "code" | "language">;
  messages: ReturnType<typeof useMessages>;
};

function renderInline(nodes: MarkdownInline[], context: Context): React.ReactNode[] {
  return nodes.map((node, index) => {
    switch (node.type) {
      case "text":
        return <React.Fragment key={index}>{node.value}</React.Fragment>;
      case "strong":
        return (
          <strong key={index} className="font-semibold">
            {renderInline(node.children, context)}
          </strong>
        );
      case "em":
        return <em key={index}>{renderInline(node.children, context)}</em>;
      case "del":
        return (
          <del key={index} className="text-muted-foreground">
            {renderInline(node.children, context)}
          </del>
        );
      case "code":
        return (
          <code
            key={index}
            dir="ltr"
            className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em] [unicode-bidi:isolate]"
          >
            {node.value}
          </code>
        );
      case "break":
        return <br key={index} />;
      case "link": {
        const children = renderInline(node.children, context);
        // An address that is not safe is shown as the text it came with.
        if (node.href === null) return <React.Fragment key={index}>{children}</React.Fragment>;
        const external = isExternalHref(node.href);
        return (
          <Button
            key={index}
            variant="link"
            agentConfirm={false}
            className="inline h-auto min-h-0 p-0 align-baseline text-[length:inherit] leading-[inherit] font-medium whitespace-normal underline decoration-1 underline-offset-4"
            render={
              <a
                href={node.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              />
            }
          >
            {children}
            {external ? (
              <span className="sr-only">{context.messages.markdown.opensInNewTab}</span>
            ) : null}
          </Button>
        );
      }
    }
  });
}

// A paragraph that is the only thing in a list item is the text of the item.
function renderBlocks(
  blocks: MarkdownBlock[],
  context: Context,
  live: boolean,
  tight = false,
): React.ReactNode {
  if (tight && blocks.length === 1 && blocks[0]?.type === "paragraph") {
    return renderInline(blocks[0].children, context);
  }
  return blocks.map((block, index) => (
    <BlockView
      key={index}
      block={block}
      context={context}
      live={live && index === blocks.length - 1}
    />
  ));
}

function Block({
  block,
  context,
  live,
}: {
  block: MarkdownBlock;
  context: Context;
  live: boolean;
}) {
  switch (block.type) {
    case "heading": {
      const Tag = `h${block.level}` as const;
      return (
        <Tag dir="auto" className={cn("m-0 text-start text-foreground", HEADING[block.level])}>
          {renderInline(block.children, context)}
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p dir="auto" className="m-0 text-start">
          {renderInline(block.children, context)}
        </p>
      );
    case "code": {
      // `ts title="a.ts"` or `src/a.ts`: a word with a dot names the file.
      const name =
        block.info.match(/title="([^"]+)"/)?.[1] ??
        block.info.split(/\s+/).find((word) => /\w\.\w+$/.test(word));
      return (
        <Code
          size="sm"
          {...context.codeProps}
          code={block.value}
          language={block.language || "text"}
          filename={name ?? context.codeProps?.filename}
          status={block.complete || !live ? "complete" : "streaming"}
        />
      );
    }
    case "blockquote":
      return (
        <blockquote
          dir="auto"
          className="m-0 flex flex-col gap-2 rounded-(--ok-radius-surface) bg-muted/60 px-4 py-3 text-start text-muted-foreground"
        >
          {renderBlocks(block.children, context, live)}
        </blockquote>
      );
    case "rule":
      return <hr className="my-1 h-px border-0 bg-foreground/10" />;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          dir="auto"
          start={block.ordered && block.start !== 1 ? block.start : undefined}
          className={cn(
            "m-0 flex flex-col gap-1.5 ps-6 text-start marker:text-muted-foreground",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item, index) => {
            const last = live && index === block.items.length - 1;
            if (item.checked === null) {
              return (
                <li key={index} className="ps-1">
                  {item.children.length > 1 || item.children[0]?.type !== "paragraph" ? (
                    <div className="flex flex-col gap-1.5">
                      {renderBlocks(item.children, context, last)}
                    </div>
                  ) : (
                    renderBlocks(item.children, context, last, true)
                  )}
                </li>
              );
            }
            // A task: the box says whether it is done, and cannot be changed here.
            return (
              <li key={index} className="-ms-6 flex list-none items-start gap-2">
                <input
                  type="checkbox"
                  disabled
                  checked={item.checked}
                  readOnly
                  aria-label={
                    item.checked
                      ? context.messages.markdown.taskDone
                      : context.messages.markdown.taskTodo
                  }
                  className="mt-[0.45em] size-4 shrink-0 accent-current"
                />
                <div className="flex min-w-0 flex-col gap-1.5">
                  {renderBlocks(item.children, context, last, true)}
                </div>
              </li>
            );
          })}
        </Tag>
      );
    }
    case "table":
      return (
        <div
          role="region"
          tabIndex={0}
          aria-label={context.messages.markdown.table}
          className="ok-focus-ring overflow-x-auto rounded-(--ok-radius-surface)"
        >
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-muted">
                {block.header.map((cell, index) => (
                  <th
                    key={index}
                    scope="col"
                    dir="auto"
                    className={cn("px-3 py-2 font-semibold", ALIGN[block.align[index] ?? "start"])}
                  >
                    {renderInline(cell, context)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="even:bg-muted/40">
                  {row.map((cell, index) => (
                    <td
                      key={index}
                      dir="auto"
                      className={cn("px-3 py-2", ALIGN[block.align[index] ?? "start"])}
                    >
                      {renderInline(cell, context)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

// A block that is finished does not draw again while the blocks after it arrive.
const BlockView = React.memo(Block, (previous, next) => {
  return (
    previous.block.source === next.block.source &&
    previous.live === next.live &&
    previous.context.streaming === next.context.streaming &&
    previous.context.codeProps === next.context.codeProps &&
    previous.context.messages === next.context.messages
  );
});

type MarkdownProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The Markdown text. */
  children: string;
  /**
   * The text is still arriving. The last block is drawn as if what is open in it were closed, so an
   * unfinished `**bold` or a fence that has no end yet never shows its marks, and a code block
   * says it is still being written.
   */
  streaming?: boolean;
  /** `default` is 16 px; `sm` is 14 px, for a reply inside a card or a narrow panel. */
  size?: MarkdownSize;
  /** Props for each code block, such as `foldable` or `maxLines`. */
  codeProps?: Omit<CodeProps, "code" | "language">;
};

/**
 * Draws Markdown, such as the reply of a model, while it is still being written. Headings,
 * paragraphs, lists and tasks, quotes, tables and rules are laid out in OKUI's own type; fenced
 * code goes to Code; links lead only to web, mail, phone and relative addresses, and the others
 * are text. HTML in the text is shown as text.
 *
 * Every block of text takes the direction of its own first letter, and the page's direction
 * sets only where the block sits. Blocks that are finished are not drawn again while later ones
 * arrive.
 */
function Markdown({
  children,
  streaming = false,
  size = "default",
  codeProps,
  className,
  ...props
}: MarkdownProps) {
  const messages = useMessages();
  const blocks = React.useMemo(() => parseMarkdown(children, { streaming }), [children, streaming]);
  const context = React.useMemo<Context>(
    () => ({ streaming, codeProps, messages }),
    [streaming, codeProps, messages],
  );
  return (
    <div
      data-slot="markdown"
      data-streaming={streaming ? "" : undefined}
      className={cn("ok-text flex min-w-0 flex-col gap-3 text-foreground", SIZE[size], className)}
      {...props}
    >
      {renderBlocks(blocks, context, streaming)}
    </div>
  );
}

export { Markdown };
export type { MarkdownProps, MarkdownSize };
