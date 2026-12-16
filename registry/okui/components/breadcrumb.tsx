// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon, SourceIcon, type IconSource } from "@/components/okui/icon";
import { Menu, MenuContent, MenuItem, MenuItemIcon, MenuTrigger } from "@/components/okui/menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { useMessages } from "@/hooks/okui/use-messages";
import { controlSize } from "@/lib/okui/control";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";
import { cn } from "@/lib/utils";

type BreadcrumbSize = "sm" | "md" | "lg";
type BreadcrumbVariant = "text" | "soft" | "outline";
type BreadcrumbShape = "rounded" | "pill";
type BreadcrumbTone = "muted" | "primary";
type BreadcrumbOverflow = "wrap" | "scroll";
type BreadcrumbSeparatorKind = "chevron" | "slash" | "dot";

/** One step of the path, for the `items` of a Breadcrumb. */
type BreadcrumbItemData = {
  /** What the step is called. */
  label: React.ReactNode;
  /** Where it goes. A step with neither `href` nor `onClick` is plain text. */
  href?: string;
  /** For a path that is not made of pages, such as a file browser: the step is a button. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** The icon before the label. */
  icon?: IconSource;
  /** `_blank` and every absolute address get `rel="noopener noreferrer"`. */
  target?: string;
  rel?: string;
  /** Replaces the plain link with your router's, such as `<Link href="/docs" />`. */
  render?: ButtonProps["render"];
  disabled?: boolean;
  /** The text of the tooltip of a cut-off label, when the label is not a string. */
  tooltip?: string;
};

type BreadcrumbContextValue = {
  size: BreadcrumbSize;
  variant: BreadcrumbVariant;
  shape: BreadcrumbShape;
  tone: BreadcrumbTone;
  truncate: boolean;
  separator: BreadcrumbSeparatorKind | React.ReactNode;
  renderLink: ((item: BreadcrumbItemData) => React.ReactElement) | undefined;
};

const BreadcrumbContext = React.createContext<BreadcrumbContextValue | null>(null);

function useBreadcrumb(part: string): BreadcrumbContextValue {
  const value = React.useContext(BreadcrumbContext);
  if (!value) throw new Error(`${part} must be used inside a Breadcrumb.`);
  return value;
}

// The path, folded: which steps show, and which go behind the gap.
type BreadcrumbRangeOptions = {
  /** The path folds when it has more steps than this. It never folds without it. */
  maxItems?: number;
  /** Steps kept at the start of a folded path. 1 by default: the root. */
  itemsBeforeCollapse?: number;
  /** Steps kept at the end of a folded path. 2 by default: the parent and the page. */
  itemsAfterCollapse?: number;
};

type BreadcrumbRange = {
  /** The indexes that show, in order, with `"ellipsis"` where the hidden steps were. */
  items: Array<number | "ellipsis">;
  /** The indexes behind the gap. */
  hidden: number[];
};

const whole = (value: number | undefined, fallback: number) =>
  value === undefined || !Number.isFinite(value) ? fallback : Math.max(0, Math.floor(value));

/**
 * Decides which steps of a path show. Past `maxItems` it keeps the first `itemsBeforeCollapse` and the
 * last `itemsAfterCollapse` and puts a gap between them. A fold hides at least two steps: with fewer
 * the gap would take the room of what it hides, so every step shows.
 */
function breadcrumbRange(length: number, options: BreadcrumbRangeOptions = {}): BreadcrumbRange {
  const all = Array.from({ length }, (_, index) => index);
  const { maxItems } = options;
  if (maxItems === undefined || !Number.isFinite(maxItems) || length <= Math.max(1, maxItems)) {
    return { items: all, hidden: [] };
  }
  const before = whole(options.itemsBeforeCollapse, 1);
  const after = whole(options.itemsAfterCollapse, 2);
  if (length - before - after < 2) return { items: all, hidden: [] };
  return {
    items: [...all.slice(0, before), "ellipsis", ...all.slice(length - after)],
    hidden: all.slice(before, length - after),
  };
}

// An address that leaves the site. A link to one, and any link that opens a new tab, gets a rel
// that keeps the other page from reaching back to this one.
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:)?\/\//i;

function breadcrumbRel(
  href: string | undefined,
  target: string | undefined,
  rel: string | undefined,
): string | undefined {
  if (!(href !== undefined && EXTERNAL.test(href)) && target !== "_blank") return rel;
  const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return [...tokens].join(" ");
}

// The element a link is drawn as: the one given to `render` with the address put on it, or a plain
// `a`, or a `button` when there is no address. The part's name goes on the element, since a Button
// names itself "button".
function linkElement(
  slot: string | undefined,
  render: ButtonProps["render"],
  href: string | undefined,
  target: string | undefined,
  rel: string | undefined,
): ButtonProps["render"] {
  const given: Record<string, string> = slot ? { "data-slot": slot } : {};
  if (href !== undefined) given.href = href;
  if (target !== undefined) given.target = target;
  if (rel !== undefined) given.rel = rel;
  if (render === undefined) return href === undefined ? <button {...given} /> : <a {...given} />;
  if (React.isValidElement(render)) return React.cloneElement(render, given);
  return render;
}

// Where the end of a scrolling path is, as an offset: the far edge, which is negative in a page that
// reads from the other side.
function endOffset(node: HTMLElement): number {
  const reach = node.scrollWidth - node.clientWidth;
  return getComputedStyle(node).direction === "rtl" ? -reach : reach;
}

// What each size maps to. The classes are written out in full, since Tailwind finds classes by
// reading the source.
const BUTTON_SIZE = { sm: "sm", md: "default", lg: "xl" } as const;
const ICON_BUTTON_SIZE = { sm: "icon-sm", md: "icon", lg: "icon-xl" } as const;
// A size is the text and the icon of the control size of the Button it maps to: `sm`, `md` and `xl`.
// `--ok-breadcrumb-icon` is the icon of the path, set once on the root and read by every part.
const ROOT_SIZE: Record<BreadcrumbSize, string> = {
  sm: `${controlSize("sm").text} [--ok-breadcrumb-icon:var(--ok-control-sm-icon)]`,
  md: `${controlSize("md").text} [--ok-breadcrumb-icon:var(--ok-control-md-icon)]`,
  lg: `${controlSize("xl").text} [--ok-breadcrumb-icon:var(--ok-control-xl-icon)]`,
};
// A step that is not a link has the box of one that is.
const BOX_SIZE: Record<BreadcrumbSize, string> = {
  sm: "gap-1 h-(--ok-control-sm) px-2.5",
  md: "gap-1.5 h-(--ok-control-md) px-2.5",
  lg: "gap-2 h-(--ok-control-xl) px-3",
};
const TEXT_SIZE: Record<BreadcrumbSize, string> = {
  sm: "gap-1 px-1 py-0.5",
  md: "gap-1.5 px-1 py-0.5",
  lg: "gap-2 px-1 py-0.5",
};
const LINK_VARIANT = { text: "link", soft: "ghost", outline: "secondary" } as const;
const SHAPE: Record<BreadcrumbShape, string> = {
  rounded: "",
  pill: "rounded-(--ok-radius-full)",
};

const LINK_TONE: Record<BreadcrumbVariant, Record<BreadcrumbTone, string>> = {
  text: {
    muted: "h-auto py-0.5 px-1 font-normal text-muted-foreground hover:text-foreground",
    primary: "h-auto py-0.5 px-1 font-normal text-primary",
  },
  soft: {
    muted: "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
    primary: "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
  },
  outline: {
    muted: "text-muted-foreground hover:text-foreground",
    primary: "text-primary",
  },
};

// The page you are on is the strongest step: the text is the foreground, a filled one is solid.
const PAGE_LOOK: Record<BreadcrumbVariant, string> = {
  text: "font-medium text-foreground",
  soft: "bg-primary font-medium text-primary-foreground",
  outline: "border border-foreground font-medium text-foreground",
};
// A step with no page of its own is as quiet as a link, and does nothing.
const TEXT_LOOK: Record<BreadcrumbVariant, string> = {
  text: "text-muted-foreground",
  soft: "bg-muted text-muted-foreground",
  outline:
    "border border-(--ok-breadcrumb-edge) [--ok-breadcrumb-edge:var(--border-strong,var(--border))] text-muted-foreground",
};

const CRUMB =
  "inline-flex min-w-0 max-w-full items-center whitespace-nowrap ok-text [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--ok-breadcrumb-icon)";
const CLIP = "group-data-[truncate=true]/breadcrumb:max-w-(--ok-breadcrumb-max)";

type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** The path as data. Without it, put the parts in as `children`. The last step is the page you are on. */
  items?: BreadcrumbItemData[];
  /** The parts, for a layout of your own. */
  children?: React.ReactNode;
  /** `chevron` (default, it turns with the page direction), `slash`, `dot`, or anything of your own. */
  separator?: BreadcrumbSeparatorKind | React.ReactNode;
  /** The size of the text, the icons and the boxes of the steps. */
  size?: BreadcrumbSize;
  /** `text` (default) is plain, `soft` gives each step a background, `outline` gives it an edge. */
  variant?: BreadcrumbVariant;
  /** `rounded` (default) follows the radius of the theme, `pill` is fully round. */
  shape?: BreadcrumbShape;
  /** `muted` (default) keeps the links quiet, `primary` colors them. */
  tone?: BreadcrumbTone;
  /** A long path `wrap`s onto more lines (default), or `scroll`s along one, ending on the page you are on. */
  overflow?: BreadcrumbOverflow;
  /** The path folds when it has more steps than this: the middle goes into a menu behind a gap. */
  maxItems?: number;
  /** Steps kept at the start of a folded path. 1 by default. */
  itemsBeforeCollapse?: number;
  /** Steps kept at the end of a folded path. 2 by default. */
  itemsAfterCollapse?: number;
  /** Cuts a long step with an ellipsis, and shows its full text in a tooltip while it is cut. `true` is 12rem, a string is a width. */
  truncate?: boolean | string;
  /** Draws each link of `items` with your router's link: `(item) => <Link href={item.href!} />`. */
  renderLink?: (item: BreadcrumbItemData) => React.ReactElement;
};

/**
 * Shows where a page sits in a hierarchy: a named navigation landmark with an ordered list of
 * steps, the last of which is the page you are on and never a link. Give it `items`, or put the
 * parts in. A long path folds into a gap that opens a menu of the hidden steps. The steps follow
 * the direction of the page, and so does the arrow between them.
 */
function Breadcrumb({
  items,
  children,
  className,
  style,
  separator = "chevron",
  size = "md",
  variant = "text",
  shape = "rounded",
  tone = "muted",
  overflow = "wrap",
  maxItems,
  itemsBeforeCollapse,
  itemsAfterCollapse,
  truncate = false,
  renderLink,
  "aria-label": ariaLabel,
  onScroll,
  ...props
}: BreadcrumbProps) {
  const messages = useMessages();
  const nav = React.useRef<HTMLElement>(null);
  const value = React.useMemo<BreadcrumbContextValue>(
    () => ({ size, variant, shape, tone, truncate: Boolean(truncate), separator, renderLink }),
    [size, variant, shape, tone, truncate, separator, renderLink],
  );
  const steps = items?.length ?? React.Children.count(children);

  // A path that scrolls opens on its end, where the page you are on is, and stays there while its size
  // changes (a font loads, a step is added) until a person scrolls it away. In a page that reads from
  // the other side the end is the other edge, and the scroll offset counts from the start.
  const pinned = React.useRef(true);
  const pin = React.useCallback(() => {
    const node = nav.current;
    if (node && pinned.current) node.scrollLeft = endOffset(node);
  }, []);
  React.useLayoutEffect(() => {
    const node = nav.current;
    if (overflow !== "scroll" || !node) return;
    pinned.current = true;
    pin();
    const observer = new ResizeObserver(pin);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [overflow, steps, pin]);
  const handleScroll: React.UIEventHandler<HTMLElement> = (event) => {
    onScroll?.(event);
    if (overflow === "scroll") {
      pinned.current =
        Math.abs(event.currentTarget.scrollLeft - endOffset(event.currentTarget)) < 2;
    }
  };

  return (
    <BreadcrumbContext.Provider value={value}>
      <nav
        ref={nav}
        data-slot="breadcrumb"
        data-overflow={overflow}
        data-truncate={truncate ? "true" : "false"}
        aria-label={ariaLabel ?? messages.breadcrumbLabel}
        {...props}
        onScroll={handleScroll}
        style={
          typeof truncate === "string"
            ? ({ "--ok-breadcrumb-max": truncate, ...style } as React.CSSProperties)
            : style
        }
        className={cn(
          "group/breadcrumb max-w-full [--ok-breadcrumb-max:12rem]",
          ROOT_SIZE[size],
          overflow === "scroll" && "-mx-1 -my-1 overflow-x-auto px-1 py-1",
          className,
        )}
      >
        {items ? (
          <BreadcrumbList>
            <BreadcrumbItems
              items={items}
              range={breadcrumbRange(items.length, {
                maxItems,
                itemsBeforeCollapse,
                itemsAfterCollapse,
              })}
            />
          </BreadcrumbList>
        ) : (
          children
        )}
      </nav>
    </BreadcrumbContext.Provider>
  );
}

function BreadcrumbItems({
  items,
  range,
}: {
  items: BreadcrumbItemData[];
  range: BreadcrumbRange;
}) {
  const { renderLink } = useBreadcrumb("BreadcrumbItems");
  const last = items.length - 1;
  return (
    <>
      {range.items.map((entry, position) => {
        const separator = position > 0 ? <BreadcrumbSeparator /> : null;
        if (entry === "ellipsis") {
          return (
            <React.Fragment key="ellipsis">
              {separator}
              <BreadcrumbItem>
                <BreadcrumbEllipsis items={range.hidden.map((index) => items[index]!)} />
              </BreadcrumbItem>
            </React.Fragment>
          );
        }
        const item = items[entry]!;
        const label = (
          <>
            {item.icon ? <SourceIcon source={item.icon} /> : null}
            {item.label}
          </>
        );
        const tooltip = item.tooltip ?? (typeof item.label === "string" ? item.label : undefined);
        const interactive = item.href !== undefined || item.onClick !== undefined;
        return (
          <React.Fragment key={entry}>
            {separator}
            <BreadcrumbItem>
              {entry === last ? (
                <BreadcrumbPage tooltip={tooltip}>{label}</BreadcrumbPage>
              ) : interactive ? (
                <BreadcrumbLink
                  href={item.href}
                  target={item.target}
                  rel={item.rel}
                  onClick={item.onClick}
                  disabled={item.disabled}
                  tooltip={tooltip}
                  render={item.render ?? renderLink?.(item)}
                >
                  {label}
                </BreadcrumbLink>
              ) : (
                <BreadcrumbText tooltip={tooltip}>{label}</BreadcrumbText>
              )}
            </BreadcrumbItem>
          </React.Fragment>
        );
      })}
    </>
  );
}

type BreadcrumbListProps = React.ComponentProps<"ol">;

/** The ordered list of steps. It wraps, or scrolls, as the Breadcrumb says. */
function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex items-center gap-1",
        "group-data-[overflow=wrap]/breadcrumb:flex-wrap group-data-[overflow=scroll]/breadcrumb:w-max group-data-[overflow=scroll]/breadcrumb:flex-nowrap",
        className,
      )}
      {...props}
    />
  );
}

/** One step of the list: a link, the page you are on, a gap or plain text. */
function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn(
        "inline-flex min-w-0 max-w-full items-center group-data-[overflow=scroll]/breadcrumb:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function Clipped({
  tip,
  textRef,
  trigger,
}: {
  tip: string | undefined;
  textRef: React.RefObject<HTMLSpanElement | null>;
  trigger: React.ReactElement;
}) {
  if (!tip) return trigger;
  // The tooltip repeats the name, so `label` keeps a screen reader from hearing it twice, and it
  // opens only while the text really is cut.
  return (
    <Tooltip
      type="label"
      onOpenChange={(open, details) => {
        const node = textRef.current;
        if (open && node && node.scrollWidth <= node.clientWidth) details.cancel();
      }}
    >
      <TooltipTrigger render={trigger} />
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  );
}

type BreadcrumbLinkProps = Omit<
  ButtonProps,
  | "variant"
  | "size"
  | "fullWidth"
  | "ripple"
  | "state"
  | "loadingText"
  | "successText"
  | "errorText"
  | "labels"
  | "agentConfirm"
  | "render"
> & {
  /** Where it goes. Drawn as a plain link; a button without it. */
  href?: string;
  target?: string;
  /** Joined with `noopener noreferrer` for a new tab or an address on another site. */
  rel?: string;
  /** Your router's link, such as `<Link href="/docs" />`. `href` is put on it. */
  render?: ButtonProps["render"];
  /** The tooltip of a cut-off label. It is the label itself when that is a string. */
  tooltip?: string;
};

/**
 * A step that goes somewhere. It is a Button drawn as a link, so it has the press feedback and the
 * focus ring of one, and a router's link takes its place through `render`.
 */
function BreadcrumbLink({
  className,
  href,
  target,
  rel,
  render,
  tooltip,
  children,
  ...props
}: BreadcrumbLinkProps) {
  const { size, variant, shape, tone, truncate } = useBreadcrumb("BreadcrumbLink");
  const text = React.useRef<HTMLSpanElement>(null);
  const label = tooltip ?? (typeof children === "string" ? children : undefined);
  const link = (
    <Button
      variant={LINK_VARIANT[variant]}
      size={BUTTON_SIZE[size]}
      {...props}
      render={linkElement(
        "breadcrumb-link",
        render,
        href,
        target,
        breadcrumbRel(href, target, rel),
      )}
      className={cn(
        "min-w-0 [&>[data-slot=button-content]]:min-w-0",
        CLIP,
        LINK_TONE[variant][tone],
        SHAPE[shape],
        className,
      )}
    >
      {truncate ? (
        <span ref={text} data-slot="breadcrumb-text" className="min-w-0 truncate">
          {children}
        </span>
      ) : (
        children
      )}
    </Button>
  );
  return truncate ? <Clipped tip={label} textRef={text} trigger={link} /> : link;
}

type BreadcrumbPageProps = React.ComponentProps<"span"> & {
  /** The tooltip of a cut-off label. It is the label itself when that is a string. */
  tooltip?: string;
};

function Crumb({
  current,
  className,
  tooltip,
  children,
  ...props
}: BreadcrumbPageProps & { current: boolean }) {
  const { size, variant, shape, truncate } = useBreadcrumb(
    current ? "BreadcrumbPage" : "BreadcrumbText",
  );
  const text = React.useRef<HTMLSpanElement>(null);
  const label = tooltip ?? (typeof children === "string" ? children : undefined);
  const crumb = (
    <span
      data-slot={current ? "breadcrumb-page" : "breadcrumb-text-step"}
      aria-current={current ? "page" : undefined}
      {...props}
      className={cn(
        CRUMB,
        CLIP,
        variant === "text" ? TEXT_SIZE[size] : BOX_SIZE[size],
        variant === "text" ? "" : "rounded-(--ok-radius-control)",
        SHAPE[shape],
        current ? PAGE_LOOK[variant] : TEXT_LOOK[variant],
        className,
      )}
    >
      {truncate ? (
        <span ref={text} data-slot="breadcrumb-text" className="min-w-0 truncate">
          {children}
        </span>
      ) : (
        children
      )}
    </span>
  );
  return truncate ? <Clipped tip={label} textRef={text} trigger={crumb} /> : crumb;
}

/**
 * The page you are on. It is not a link, and it says `aria-current="page"` so a screen reader
 * announces it as the current page.
 */
function BreadcrumbPage(props: BreadcrumbPageProps) {
  return <Crumb current {...props} />;
}

/** A step that has no page of its own, such as a section: text as quiet as a link, doing nothing. */
function BreadcrumbText(props: BreadcrumbPageProps) {
  return <Crumb current={false} {...props} />;
}

type BreadcrumbSeparatorProps = Omit<React.ComponentProps<"li">, "children"> & {
  /** What goes between the steps, in place of the one of the Breadcrumb. */
  children?: React.ReactNode;
};

function Mark({ kind }: { kind: BreadcrumbSeparatorKind | React.ReactNode }) {
  if (kind === "chevron") return <Icon icon={ChevronRightIcon} />;
  if (kind === "slash") return <span>/</span>;
  if (kind === "dot") {
    return <span className="size-1 rounded-(--ok-radius-full) bg-current" />;
  }
  return <>{kind}</>;
}

/**
 * What sits between two steps. It is hidden from assistive technology, since the list already says
 * how many steps there are. The chevron is a direction icon, so it turns with the page.
 */
function BreadcrumbSeparator({ className, children, ...props }: BreadcrumbSeparatorProps) {
  const { separator } = useBreadcrumb("BreadcrumbSeparator");
  return (
    <li
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
      className={cn(
        "inline-flex shrink-0 items-center text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--ok-breadcrumb-icon)",
        className,
      )}
      {...props}
    >
      <Mark kind={children ?? separator} />
    </li>
  );
}

type BreadcrumbEllipsisProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The steps that are hidden. They open from the gap as a menu of links. */
  items?: BreadcrumbItemData[];
  /** Menu items of your own, in place of `items`. A gap with neither is only a mark. */
  children?: React.ReactNode;
  /** The name of the button, "Show hidden path" in the language of the page. */
  label?: string;
};

/**
 * The gap of a folded path. With `items`, or menu items as `children`, it is a button that opens
 * the hidden steps in a menu: the arrow keys move through them, Enter follows one and Escape closes
 * the menu. Without either it is a mark.
 */
function BreadcrumbEllipsis({
  items,
  children,
  label,
  className,
  ...props
}: BreadcrumbEllipsisProps) {
  const messages = useMessages();
  const { size, variant, shape, tone, renderLink } = useBreadcrumb("BreadcrumbEllipsis");
  if (!items?.length && !children) {
    return (
      <span
        role="img"
        aria-label={label ?? messages.breadcrumbMore}
        data-slot="breadcrumb-ellipsis"
        {...props}
        className={cn(
          "inline-flex items-center justify-center text-muted-foreground [&_svg:not([class*='size-'])]:size-(--ok-breadcrumb-icon)",
          className,
        )}
      >
        <Icon icon={MoreHorizontalIcon} />
      </span>
    );
  }
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            render={<button data-slot="breadcrumb-ellipsis" />}
            variant={variant === "outline" ? "secondary" : "ghost"}
            size={ICON_BUTTON_SIZE[size]}
            aria-label={label ?? messages.breadcrumbShowHidden}
            className={cn(
              variant === "text"
                ? tone === "primary"
                  ? "text-primary"
                  : "text-muted-foreground hover:text-accent-foreground"
                : LINK_TONE[variant][tone],
              SHAPE[shape],
              className,
            )}
          />
        }
      >
        <Icon icon={MoreHorizontalIcon} />
      </MenuTrigger>
      <MenuContent align="start">
        {children ??
          items?.map((item, index) => {
            const { href, target, rel, onClick } = item;
            const custom = item.render ?? renderLink?.(item);
            return (
              <MenuItem
                key={index}
                value={String(index)}
                disabled={item.disabled}
                onClick={onClick}
                render={
                  href === undefined && !custom
                    ? undefined
                    : linkElement(undefined, custom, href, target, breadcrumbRel(href, target, rel))
                }
              >
                {item.icon ? (
                  <MenuItemIcon>
                    <SourceIcon source={item.icon} />
                  </MenuItemIcon>
                ) : null}
                {item.label}
              </MenuItem>
            );
          })}
      </MenuContent>
    </Menu>
  );
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbText,
  breadcrumbRange,
  breadcrumbRel,
};
export type {
  BreadcrumbEllipsisProps,
  BreadcrumbItemData,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbRange,
  BreadcrumbRangeOptions,
  BreadcrumbSeparatorProps,
};
