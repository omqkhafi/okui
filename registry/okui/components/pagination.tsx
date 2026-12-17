// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createPaginationController,
  Pagination as PaginationPrimitive,
  PaginationEllipsis as PaginationEllipsisPrimitive,
  PaginationFirst as PaginationFirstPrimitive,
  PaginationItem as PaginationItemPrimitive,
  PaginationLast as PaginationLastPrimitive,
  PaginationLink as PaginationLinkPrimitive,
  PaginationList as PaginationListPrimitive,
  PaginationNext as PaginationNextPrimitive,
  paginationRange,
  PaginationPrevious as PaginationPreviousPrimitive,
  type PaginationController,
  type PaginationRangeItem,
} from "@ui-sdk/react/pagination";
import * as React from "react";

import { Button, buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import {
  Select,
  SelectContent,
  SelectLabel,
  SelectTrigger,
  type ListData,
} from "@/components/okui/select";
import { FieldLookProvider, flatVariant, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { controlSize, type ControlSize } from "@/lib/okui/control";
import { toWesternDigits } from "@/lib/okui/digits";
import { ArrowDoubleLeftIcon } from "@/lib/okui/icons/arrow-double-left";
import { ArrowDoubleRightIcon } from "@/lib/okui/icons/arrow-double-right";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { cn } from "@/lib/utils";

type Size = "xs" | "sm" | "default" | "lg" | "xl" | "2xl";
type ButtonLook = "default" | "secondary" | "ghost";
type Shape = "rounded" | "pill";
type Steps = "icon" | "text" | "both";

// A page is as wide as it is tall, and grows with its digits. The classes are written out in full,
// since Tailwind finds classes by reading the source. Every size is a size of the control ladder
// (`default` is its `md`), so a page, a step, a status, a select and a field are as high as a Button
// of the same size.
const BUNDLE: Record<Size, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};
const MIN_WIDTH: Record<Size, string> = {
  xs: "min-w-(--ok-control-xs)",
  sm: "min-w-(--ok-control-sm)",
  default: "min-w-(--ok-control-md)",
  lg: "min-w-(--ok-control-lg)",
  xl: "min-w-(--ok-control-xl)",
  "2xl": "min-w-(--ok-control-2xl)",
};
const ICON_SIZE = {
  xs: "icon-xs",
  sm: "icon-sm",
  default: "icon",
  lg: "icon-lg",
  xl: "icon-xl",
  "2xl": "icon-2xl",
} as const;
const INPUT_WIDTH: Record<Size, string> = {
  xs: "w-12",
  sm: "w-14",
  default: "w-16",
  lg: "w-18",
  xl: "w-20",
  "2xl": "w-24",
};
const SELECT_WIDTH: Record<Size, string> = {
  xs: "w-20",
  sm: "w-20",
  default: "w-24",
  lg: "w-24",
  xl: "w-28",
  "2xl": "w-32",
};

// The page buttons of a joined bar share their edges: the corners that meet are square, and a
// hairline of the page between two buttons keeps them apart, since a button has no border.
const JOINED = [
  "gap-px",
  "[&>li:not(:first-child)>*]:rounded-s-none",
  "[&>li:not(:last-child)>*]:rounded-e-none",
].join(" ");

type PaginationContextValue = {
  page: number;
  pageCount: number;
  items: PaginationRangeItem[];
  total: number | undefined;
  pageSize: number;
  pageSizes: readonly number[];
  setPageSize: (size: number) => void;
  controller: PaginationController;
  disabled: boolean;
  format: (n: number) => string;
  variant: ButtonLook;
  currentVariant: ButtonLook;
  size: Size;
  shape: Shape;
  joined: boolean;
  steps: Steps;
  edges: boolean;
  jump: boolean;
  compact: boolean | "narrow";
};

const PaginationContext = React.createContext<PaginationContextValue | null>(null);

function usePagination(part: string): PaginationContextValue {
  const value = React.useContext(PaginationContext);
  if (!value) throw new Error(`${part} must be used inside a Pagination.`);
  return value;
}

type PaginationRootProps = React.ComponentProps<typeof PaginationPrimitive>;

type PaginationProps = Omit<
  PaginationRootProps,
  "className" | "style" | "children" | "render" | "pageSize" | "disabled"
> & {
  className?: string;
  /** The parts, for a layout of your own. Without them, the options below lay it out. */
  children?: React.ReactNode;
  /** The look of every page and step: `ghost` (default) or `secondary`, or `default` for a filled one. */
  variant?: ButtonLook;
  /** The look of the current page. A filled `default` unless it is told otherwise. */
  currentVariant?: ButtonLook;
  /** The size of every button and field: a size of the control ladder, `xs` to `2xl`, `default` being `md`. */
  size?: Size;
  /** `rounded` (default) follows the radius of the theme, `pill` is fully round. */
  shape?: Shape;
  /** The buttons share their edges, as one bar. Best with `variant="secondary"`. */
  joined?: boolean;
  /** What Previous and Next show: an `icon` (default), `text`, or `both`. They are named either way. */
  steps?: Steps;
  /** First and Last, to the ends. */
  edges?: boolean;
  /** An ellipsis that can be pressed: it goes to the middle of the pages it hides. */
  jump?: boolean;
  /**
   * Shows "Page 3 of 10" between Previous and Next in place of the pages. `"narrow"` does it only
   * on a screen narrower than the `sm` breakpoint, and shows the pages on a wider one.
   */
  compact?: boolean | "narrow";
  /** "Showing 21–30 of 245". It needs `total`. */
  summary?: boolean;
  /** The sizes a person can choose from, as a select: needs `total`. Choosing one goes back to page 1. */
  pageSizes?: readonly number[];
  /** A field to type a page in and go to it. */
  goto?: boolean;
  /** How many items fit on a page, with `total`. Pass it to control the size; use `onPageSizeChange` with it. */
  pageSize?: number;
  /** The size the page starts with, when the size is not controlled. 10 by default. */
  defaultPageSize?: number;
  /** Called when a person chooses another page size. */
  onPageSizeChange?: (size: number) => void;
  /** Whether every page and step does nothing, as while results load. A controller still pages it. */
  disabled?: boolean;
  /** The look of the page size select and the page field, when it is not the one of the page. */
  fieldVariant?: FieldVariant;
  /** Shows the soft focus halo on the select and the field. Off by default, as on every field. */
  focusRing?: boolean;
  /** The digits and grouping of every number shown, a BCP 47 tag. Western digits in the language of the page by default. */
  locale?: string;
};

/**
 * Moves between pages: Previous and Next, the pages around the current one with the ends and a
 * gap that can be pressed, from a page count or from `total` and a page size. It is a named
 * navigation landmark that says "Page 3 of 10" after the page changes. With `getHref`, every page
 * is a real link. Pass the parts as `children` for a layout of your own.
 */
function Pagination({
  className,
  children,
  variant = "ghost",
  currentVariant = "default",
  size = "default",
  shape = "rounded",
  joined = false,
  steps = "icon",
  edges = false,
  jump = false,
  compact = false,
  summary = false,
  pageSizes,
  goto = false,
  pageSize: controlledSize,
  defaultPageSize = 10,
  onPageSizeChange,
  disabled = false,
  fieldVariant,
  focusRing,
  locale,
  total,
  pageCount,
  controller: given,
  "aria-label": ariaLabel,
  ...options
}: PaginationProps) {
  const messages = useMessages();
  const language = useLocale();
  const tag = locale ?? `${language}-u-nu-latn`;
  const format = React.useMemo(() => {
    const formatter = new Intl.NumberFormat(tag);
    return (n: number) => formatter.format(n);
  }, [tag]);
  const [own] = React.useState(() => createPaginationController());
  const controller = given ?? own;
  const [heldSize, setHeldSize] = React.useState(defaultPageSize);
  const pageSize = controlledSize ?? heldSize;
  const setPageSize = React.useCallback(
    (next: number) => {
      if (controlledSize === undefined) setHeldSize(next);
      onPageSizeChange?.(next);
      controller.setPage(1);
    },
    [controlledSize, onPageSizeChange, controller],
  );
  const sizes = pageSizes ?? NO_SIZES;
  const look = React.useMemo<Look>(
    () => ({ variant, currentVariant, size, shape, joined, steps, edges, jump, compact }),
    [variant, currentVariant, size, shape, joined, steps, edges, jump, compact],
  );
  const counted = total === undefined ? { pageCount } : { total, pageSize };
  return (
    <PaginationPrimitive
      data-slot="pagination"
      aria-label={ariaLabel ?? messages.paginationLabel}
      {...options}
      {...counted}
      controller={controller}
      disabled={disabled}
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-3 text-sm",
        summary && "justify-between",
        className,
      )}
    >
      {(state) => (
        <Body
          state={state}
          total={total}
          pageSize={pageSize}
          pageSizes={sizes}
          setPageSize={setPageSize}
          controller={controller}
          disabled={disabled}
          format={format}
          look={look}
          extras={{ summary, pageSizes: pageSizes !== undefined, goto }}
          field={{ variant: fieldVariant, focusRing }}
        >
          {children}
        </Body>
      )}
    </PaginationPrimitive>
  );
}

const NO_SIZES: readonly number[] = [];

type Look = Pick<
  PaginationContextValue,
  | "variant"
  | "currentVariant"
  | "size"
  | "shape"
  | "joined"
  | "steps"
  | "edges"
  | "jump"
  | "compact"
>;

function Body({
  state,
  total,
  pageSize,
  pageSizes,
  setPageSize,
  controller,
  disabled,
  format,
  look,
  extras,
  field,
  children,
}: {
  state: { page: number; pageCount: number; items: PaginationRangeItem[] };
  total: number | undefined;
  pageSize: number;
  pageSizes: readonly number[];
  setPageSize: (size: number) => void;
  controller: PaginationController;
  disabled: boolean;
  format: (n: number) => string;
  look: Look;
  extras: { summary: boolean; pageSizes: boolean; goto: boolean };
  field: { variant: FieldVariant | undefined; focusRing: boolean | undefined };
  children: React.ReactNode;
}) {
  const messages = useMessages();
  const { page, pageCount, items } = state;
  const value = React.useMemo<PaginationContextValue>(
    () => ({
      page,
      pageCount,
      items,
      total,
      pageSize,
      pageSizes,
      setPageSize,
      controller,
      disabled,
      format,
      ...look,
    }),
    [
      page,
      pageCount,
      items,
      total,
      pageSize,
      pageSizes,
      setPageSize,
      controller,
      disabled,
      format,
      look,
    ],
  );

  // What a screen reader hears after the page changes, and not when the pagination first shows.
  const before = React.useRef(page);
  const [said, setSaid] = React.useState("");
  React.useEffect(() => {
    if (before.current === page) return;
    before.current = page;
    setSaid(messages.paginationStatus(format(page), format(pageCount)));
  }, [page, pageCount, format, messages]);

  const rest = (
    <>
      {extras.pageSizes ? <PaginationPageSize /> : null}
      <PaginationList />
      {extras.goto ? <PaginationGoto /> : null}
    </>
  );
  return (
    <PaginationContext.Provider value={value}>
      <FieldLookProvider variant={field.variant} focusRing={field.focusRing}>
        {children ??
          (extras.summary ? (
            <>
              <PaginationSummary />
              <div
                data-slot="pagination-controls"
                className="flex flex-wrap items-center gap-x-4 gap-y-3"
              >
                {rest}
              </div>
            </>
          ) : (
            rest
          ))}
      </FieldLookProvider>
      <span role="status" aria-live="polite" className="sr-only">
        {said}
      </span>
    </PaginationContext.Provider>
  );
}

type PartOf<C extends React.JSXElementConstructor<any>> = Omit<
  React.ComponentProps<C>,
  "className" | "style"
> & {
  className?: string;
};

/** The row of items. Without children it lays out the steps, the pages and the gaps for you. */
function PaginationList({ className, children, ...props }: PartOf<typeof PaginationListPrimitive>) {
  const c = usePagination("PaginationList");
  return (
    <PaginationListPrimitive
      data-slot="pagination-list"
      data-joined={c.joined ? "" : undefined}
      className={cn("flex flex-wrap items-center gap-1", c.joined && JOINED, className)}
      {...props}
    >
      {children ?? <Items />}
    </PaginationListPrimitive>
  );
}

// The page nearest the middle of the pages a gap hides.
function middleOf(items: PaginationRangeItem[], index: number, pageCount: number): number {
  const before = items[index - 1];
  const after = items[index + 1];
  const from = typeof before === "number" ? before : 0;
  const to = typeof after === "number" ? after : pageCount + 1;
  return Math.floor((from + to) / 2);
}

function Items() {
  const c = usePagination("PaginationList");
  const hidden = c.compact === "narrow" ? "max-sm:hidden" : undefined;
  return (
    <>
      {c.edges ? (
        <PaginationItem>
          <PaginationFirst />
        </PaginationItem>
      ) : null}
      <PaginationItem>
        <PaginationPrevious />
      </PaginationItem>
      {c.compact === true
        ? null
        : c.items.map((item, index) => (
            <PaginationItem key={item} className={hidden}>
              {typeof item === "number" ? (
                <PaginationLink page={item} />
              ) : c.jump ? (
                <PaginationEllipsis page={middleOf(c.items, index, c.pageCount)} />
              ) : (
                <PaginationEllipsis />
              )}
            </PaginationItem>
          ))}
      {c.compact ? (
        <PaginationItem className={c.compact === "narrow" ? "sm:hidden" : undefined}>
          <PaginationStatus />
        </PaginationItem>
      ) : null}
      <PaginationItem>
        <PaginationNext />
      </PaginationItem>
      {c.edges ? (
        <PaginationItem>
          <PaginationLast />
        </PaginationItem>
      ) : null}
    </>
  );
}

/** One entry of the list, around a page, a step or a gap. */
function PaginationItem({ className, ...props }: PartOf<typeof PaginationItemPrimitive>) {
  return (
    <PaginationItemPrimitive
      data-slot="pagination-item"
      className={cn("flex", className)}
      {...props}
    />
  );
}

type PaginationLinkProps = Omit<PartOf<typeof PaginationLinkPrimitive>, "children"> & {
  /** What the link shows, the page number written in the page's digits unless it says otherwise. */
  children?: React.ReactNode;
};

/**
 * A page. The current one has `aria-current="page"` and the look of `currentVariant`. A button
 * unless the pagination has `getHref`, which makes it a link to its page.
 */
function PaginationLink({ page, className, children, ...props }: PaginationLinkProps) {
  const c = usePagination("PaginationLink");
  const messages = useMessages();
  return (
    <PaginationLinkPrimitive
      data-slot="pagination-link"
      page={page}
      aria-label={messages.paginationPage(c.format(page))}
      className={(state) =>
        cn(
          buttonVariants({ variant: state.current ? c.currentVariant : c.variant, size: c.size }),
          MIN_WIDTH[c.size],
          "ok-figures tabular-nums aria-disabled:pointer-events-none",
          c.shape === "pill" && "rounded-(--ok-radius-full)",
          className,
        )
      }
      {...props}
    >
      {children ?? c.format(page)}
    </PaginationLinkPrimitive>
  );
}

const STEP_ICONS = {
  previous: { icon: ChevronLeftIcon, edge: "inline-start" },
  next: { icon: ChevronRightIcon, edge: "inline-end" },
  first: { icon: ArrowDoubleLeftIcon, edge: "inline-start" },
  last: { icon: ArrowDoubleRightIcon, edge: "inline-end" },
} as const;

type StepKind = keyof typeof STEP_ICONS;
type StepProps = PartOf<typeof PaginationPreviousPrimitive>;

function stepClass(c: PaginationContextValue, className: string | undefined) {
  return cn(
    buttonVariants({
      variant: c.variant,
      size: c.steps === "icon" ? ICON_SIZE[c.size] : c.size,
    }),
    "aria-disabled:pointer-events-none",
    c.shape === "pill" && "rounded-(--ok-radius-full)",
    className,
  );
}

// The icon sits at the edge the step points to. It mirrors with the direction of the page, so
// `inline-start` is the start of the line in either direction.
function StepContent({ kind }: { kind: StepKind }) {
  const c = usePagination("PaginationStep");
  const messages = useMessages();
  const { icon, edge } = STEP_ICONS[kind];
  const text = {
    previous: messages.paginationPreviousText,
    next: messages.paginationNextText,
    first: messages.paginationFirstText,
    last: messages.paginationLastText,
  }[kind];
  const glyph = c.steps === "text" ? null : <Icon icon={icon} data-icon={edge} />;
  const label = c.steps === "icon" ? null : <span>{text}</span>;
  return edge === "inline-start" ? (
    <>
      {glyph}
      {label}
    </>
  ) : (
    <>
      {label}
      {glyph}
    </>
  );
}

/** Goes to the previous page. It stays focusable on the first page, with `aria-disabled`. */
function PaginationPrevious({ className, children, ...props }: StepProps) {
  const c = usePagination("PaginationPrevious");
  const messages = useMessages();
  return (
    <PaginationPreviousPrimitive
      data-slot="pagination-previous"
      aria-label={messages.paginationPrevious}
      className={stepClass(c, className)}
      {...props}
    >
      {children ?? <StepContent kind="previous" />}
    </PaginationPreviousPrimitive>
  );
}

/** Goes to the next page. It stays focusable on the last page, with `aria-disabled`. */
function PaginationNext({ className, children, ...props }: StepProps) {
  const c = usePagination("PaginationNext");
  const messages = useMessages();
  return (
    <PaginationNextPrimitive
      data-slot="pagination-next"
      aria-label={messages.paginationNext}
      className={stepClass(c, className)}
      {...props}
    >
      {children ?? <StepContent kind="next" />}
    </PaginationNextPrimitive>
  );
}

/** Goes to the first page. */
function PaginationFirst({ className, children, ...props }: StepProps) {
  const c = usePagination("PaginationFirst");
  const messages = useMessages();
  return (
    <PaginationFirstPrimitive
      data-slot="pagination-first"
      aria-label={messages.paginationFirst}
      className={stepClass(c, className)}
      {...props}
    >
      {children ?? <StepContent kind="first" />}
    </PaginationFirstPrimitive>
  );
}

/** Goes to the last page. */
function PaginationLast({ className, children, ...props }: StepProps) {
  const c = usePagination("PaginationLast");
  const messages = useMessages();
  return (
    <PaginationLastPrimitive
      data-slot="pagination-last"
      aria-label={messages.paginationLast}
      className={stepClass(c, className)}
      {...props}
    >
      {children ?? <StepContent kind="last" />}
    </PaginationLastPrimitive>
  );
}

type PaginationEllipsisProps = Omit<PartOf<typeof PaginationEllipsisPrimitive>, "children"> & {
  /** Makes the gap a button, or a link with `getHref`, that goes to this page. */
  page?: number;
  children?: React.ReactNode;
};

/**
 * A gap in the pages. It is hidden from screen readers, since the pages around it say which there
 * are. With `page` it goes there, and shows the arrow of its direction while it has the pointer or
 * the focus, named "Jump to page 12".
 */
function PaginationEllipsis({ page, className, children, ...props }: PaginationEllipsisProps) {
  const c = usePagination("PaginationEllipsis");
  const messages = useMessages();
  const look = cn(
    buttonVariants({ variant: c.variant, size: c.size }),
    MIN_WIDTH[c.size],
    c.shape === "pill" && "rounded-(--ok-radius-full)",
  );
  if (page === undefined) {
    return (
      <PaginationEllipsisPrimitive
        data-slot="pagination-ellipsis"
        className={cn(look, "pointer-events-none text-muted-foreground", className)}
        {...props}
      >
        {children}
      </PaginationEllipsisPrimitive>
    );
  }
  const back = page < c.page;
  return (
    <PaginationLinkPrimitive
      data-slot="pagination-ellipsis"
      data-jump=""
      page={page}
      aria-label={messages.paginationJump(c.format(page))}
      className={cn(look, "text-muted-foreground aria-disabled:pointer-events-none", className)}
    >
      <span
        aria-hidden="true"
        className="group-hover/button:hidden group-focus-visible/button:hidden"
      >
        {children ?? "…"}
      </span>
      <Icon
        icon={back ? ArrowDoubleLeftIcon : ArrowDoubleRightIcon}
        className="hidden group-hover/button:block group-focus-visible/button:block"
      />
    </PaginationLinkPrimitive>
  );
}

/** "Page 3 of 10", for a pagination too narrow for its pages. */
function PaginationStatus({ className, ...props }: React.ComponentProps<"span">) {
  const c = usePagination("PaginationStatus");
  const messages = useMessages();
  const { height, px, text } = controlSize(BUNDLE[c.size]);
  return (
    <span
      data-slot="pagination-status"
      className={cn(
        "ok-text ok-figures flex items-center justify-center font-medium whitespace-nowrap tabular-nums",
        px,
        text,
        c.joined && ["bg-secondary text-muted-foreground", height],
        className,
      )}
      {...props}
    >
      {messages.paginationStatus(c.format(c.page), c.format(c.pageCount))}
    </span>
  );
}

/** "Showing 21–30 of 245". It needs the pagination to know `total`, and shows nothing without it. */
function PaginationSummary({ className, ...props }: React.ComponentProps<"p">) {
  const c = usePagination("PaginationSummary");
  const messages = useMessages();
  if (c.total === undefined) return null;
  const from = c.total === 0 ? 0 : (c.page - 1) * c.pageSize + 1;
  const to = Math.min(c.page * c.pageSize, c.total);
  return (
    <p
      data-slot="pagination-summary"
      className={cn("ok-text text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    >
      {c.total === 0
        ? messages.paginationNoItems
        : messages.paginationSummary(c.format(from), c.format(to), c.format(c.total))}
    </p>
  );
}

type FieldPartProps = {
  className?: string;
  /** How the field looks: `outline`, `soft` (default) or `bare`, as on every field. */
  variant?: FieldVariant;
  /** Shows the soft focus halo. Off by default. */
  focusRing?: boolean;
};

type PageSizeProps = FieldPartProps & {
  /** The sizes to choose from. The ones given to `pageSizes` on the pagination, or 10, 20, 50 and 100. */
  sizes?: readonly number[];
};

const DEFAULT_SIZES: readonly number[] = [10, 20, 50, 100];

/** A select for how many items a page holds. Choosing a size goes back to page 1. */
function PaginationPageSize({ className, variant, focusRing, sizes }: PageSizeProps) {
  const c = usePagination("PaginationPageSize");
  const messages = useMessages();
  const choices = sizes ?? (c.pageSizes.length > 0 ? c.pageSizes : DEFAULT_SIZES);
  // The size now in use is always a choice, so the select never shows a size it does not list.
  const listed = choices.includes(c.pageSize)
    ? choices
    : [...choices, c.pageSize].sort((a, b) => a - b);
  const items: ListData = listed.map((n) => ({ value: String(n), label: c.format(n) }));
  return (
    <div data-slot="pagination-page-size" className={cn("flex items-center gap-2", className)}>
      <Select
        items={items}
        value={String(c.pageSize)}
        onValueChange={(next) => c.setPageSize(Number(next))}
        disabled={c.disabled}
        size={c.size}
        variant={flatVariant(variant)}
        focusRing={focusRing}
      >
        <SelectLabel className="whitespace-nowrap text-muted-foreground">
          {messages.paginationPageSize}
        </SelectLabel>
        <SelectTrigger className={SELECT_WIDTH[c.size]} />
        <SelectContent />
      </Select>
    </div>
  );
}

/** A field to type a page in, with a button that goes there. Enter goes too. A page out of range goes to the nearest end. */
function PaginationGoto({ className, variant, focusRing }: FieldPartProps) {
  const c = usePagination("PaginationGoto");
  const messages = useMessages();
  const id = React.useId();
  const [text, setText] = React.useState("");
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const n = Number.parseInt(toWesternDigits(text.trim()), 10);
    if (Number.isNaN(n)) return;
    c.controller.setPage(Math.min(Math.max(n, 1), c.pageCount));
    setText("");
  };
  return (
    <form
      data-slot="pagination-goto"
      onSubmit={submit}
      className={cn("flex items-center gap-2", className)}
    >
      <label
        htmlFor={id}
        className="ok-text text-sm font-medium whitespace-nowrap text-muted-foreground"
      >
        {messages.paginationGoto}
      </label>
      <Input
        id={id}
        value={text}
        onChange={(event) => setText(event.target.value)}
        inputMode="numeric"
        enterKeyHint="go"
        autoComplete="off"
        disabled={c.disabled}
        size={c.size}
        variant={flatVariant(variant)}
        focusRing={focusRing}
        placeholder={c.format(c.page)}
        className={cn(INPUT_WIDTH[c.size], "ok-figures text-center tabular-nums")}
      />
      {/* The button is the field's pair, so it takes the look the field was given here. */}
      <FieldLookProvider variant={variant}>
        <Button
          type="submit"
          variant="secondary"
          size={ICON_SIZE[c.size]}
          disabled={c.disabled}
          aria-label={messages.paginationGotoSubmit}
        >
          <Icon icon={ChevronRightIcon} />
        </Button>
      </FieldLookProvider>
    </form>
  );
}

export {
  createPaginationController,
  Pagination,
  PaginationEllipsis,
  PaginationFirst,
  PaginationGoto,
  PaginationItem,
  PaginationLast,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
  paginationRange,
  PaginationStatus,
  PaginationSummary,
};
export type { PaginationController, PaginationProps, PaginationRangeItem };
