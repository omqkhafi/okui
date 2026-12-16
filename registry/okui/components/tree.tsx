// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Tree as TreePrimitive,
  TreeGroup as TreeGroupPrimitive,
  TreeItem as TreeItemPrimitive,
  TreeItemCheckbox as TreeItemCheckboxPrimitive,
  TreeItemIndicator as TreeItemIndicatorPrimitive,
  TreeItemLabel as TreeItemLabelPrimitive,
  treeFromPaths,
  type TreeItemData,
  type TreeItemState,
  type TreeMode,
} from "@ui-sdk/react/tree";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { FileIcon } from "@/lib/okui/icons/file";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { FolderOpenIcon } from "@/lib/okui/icons/folder-open";
import { LoadingIcon } from "@/lib/okui/icons/loading";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Component tokens (rule 13), set on the root by its size, read by every row, arrow, icon and guide:
//
//   --ok-tree-row     the height of a row: a step of the row ladder (`--ok-row-sm`, `-md`, `-lg`)
//   --ok-tree-icon    the icon of a row and the arrow of a branch: the icon of the control size beside it
//   --ok-tree-indent  how far a level moves in: an icon and a gap, so a child's arrow sits under its
//                     parent's icon
//   --ok-tree-pad     the room at the start of a row, before the arrow of the first level
//
// A row, its guide line and the arrow all agree on where a level begins. Hover is a step of fill
// (`--ok-fill-1`) and the selected row two steps deeper with its label at weight 500, so the state is
// not told by the fill alone. Class names are written out in full, since Tailwind finds classes by
// reading the source.
const SIZE = {
  sm: "ok-step-xs [--ok-tree-row:var(--ok-row-sm)] [--ok-tree-icon:var(--ok-control-sm-icon)]",
  default: "ok-step-sm [--ok-tree-row:var(--ok-row-md)] [--ok-tree-icon:var(--ok-control-md-icon)]",
  lg: "ok-step-base [--ok-tree-row:var(--ok-row-lg)] [--ok-tree-icon:var(--ok-control-xl-icon)]",
} as const;

type Size = keyof typeof SIZE;

/** One item of the `items` shorthand: the data of the UI SDK tree, and what OKUI draws with it. */
type TreeNode = TreeItemData & {
  /** An icon before the text. It is decoration: the text is the name. */
  icon?: React.ReactNode;
  /** The icon a branch shows while it is open. Left out, `icon` stays. */
  openIcon?: React.ReactNode;
  /** Something at the end of the row, such as a count. */
  end?: React.ReactNode;
  children?: TreeNode[];
};

type Details = { canceled: boolean; source: Parameters<typeof feedbackSource>[0] };

type TreeContextValue = { checkable: boolean; icons: boolean };

const TreeContext = React.createContext<TreeContextValue>({ checkable: false, icons: false });

const ROOT =
  "group/tree ok-text flex w-full min-w-0 flex-col outline-transparent [--ok-tree-indent:calc(var(--ok-tree-icon)+var(--ok-space-stack-xs))] [--ok-tree-pad:var(--ok-space-stack-sm)]";

type TreeProps<Mode extends TreeMode = "single"> = Omit<
  React.ComponentProps<typeof TreePrimitive<Mode>>,
  "className" | "render" | "items"
> & {
  className?: string;
  /**
   * The items as data: each a `value`, a `label` and, for a branch, `children`, with `icon`,
   * `openIcon` and `end` for what OKUI draws. Draws the rows when there are no children, and gives
   * the tree its whole shape, closed branches included.
   */
  items?: TreeNode[];
  /** The height of a row, its icons and its indent: `sm`, `default` or `lg`. */
  size?: Size;
  /** Draws a line down each open branch, at the arrow of its parent. */
  guides?: boolean;
  /**
   * With `items` or `paths`, draws a folder for a branch and a file for a leaf, unless an item
   * brings an `icon` of its own. Off by default, so a tree of mailboxes or settings has none.
   */
  icons?: boolean;
};

/**
 * A hierarchy that opens and closes: files in folders, pages in a sidebar, choices in groups. It
 * has one tab stop and moves with the arrow keys, as the WAI-ARIA tree pattern asks: Down and Up
 * between the rows that show, Right and Left open and close a branch or move to its first child
 * and its parent (they swap in an RTL page), Home and End to the ends, `*` opens the
 * branches beside the focused one, and typing a name moves to the next row that starts with it.
 *
 * Pass `items` (or `paths`) and it draws the rows itself; pass children, built from `TreeItem`,
 * `TreeItemLabel` and `TreeGroup`, to lay them out yourself. Selection (`mode`), open branches
 * and the checkboxes (`checkable`) are three separate values, each uncontrolled, controlled or
 * driven from anywhere with a controller. It is built on the Tree of UI SDK.
 */
function Tree<Mode extends TreeMode = "single">({
  className,
  size = "default",
  guides = false,
  icons = false,
  checkable,
  items,
  paths,
  children,
  announcement,
  pendingAnnouncement,
  onExpandedChange,
  onValueChange,
  onCheckedChange,
  ...props
}: TreeProps<Mode>) {
  const text = useMessages();
  const emit = useFeedback();
  const named = "aria-label" in props || "aria-labelledby" in props;
  React.useEffect(() => {
    if (!named) warnOnce("treeNeedsName");
  }, [named]);

  // The open branches before a change, to tell an opening from a closing: a controlled value is
  // read each render, an uncontrolled one is kept here.
  const open = React.useRef<string[]>(
    (props.expanded as string[] | undefined) ?? props.defaultExpanded ?? [],
  );
  React.useEffect(() => {
    if (props.expanded !== undefined) open.current = props.expanded;
  }, [props.expanded]);

  const handleExpanded: NonNullable<TreeProps<Mode>["onExpandedChange"]> = (next, details) => {
    const before = open.current;
    onExpandedChange?.(next, details);
    if (details.canceled) return;
    open.current = next;
    // One event per press. A controller, a find in page or a branch that opens to reveal the
    // current page is not one.
    const source = feedbackSource(details.source);
    if (source) emit(next.length < before.length ? "close" : "open", { source });
  };

  const handleValue = ((value: never, details: Details) => {
    (onValueChange as ((value: never, details: Details) => void) | undefined)?.(value, details);
    const source = feedbackSource(details.source);
    if (source && !details.canceled) emit("select", { source });
  }) as unknown as NonNullable<TreeProps<Mode>["onValueChange"]>;

  const handleChecked: NonNullable<TreeProps<Mode>["onCheckedChange"]> = (next, details) => {
    onCheckedChange?.(next, details);
    const source = feedbackSource(details.source);
    if (source && !details.canceled) emit("toggle", { source, on: true });
  };

  const rows = items ?? (paths ? (treeFromPaths(paths) as TreeNode[]) : undefined);
  const context = React.useMemo(
    () => ({ checkable: Boolean(checkable), icons }),
    [checkable, icons],
  );

  return (
    <TreeContext value={context}>
      <TreePrimitive<Mode>
        data-size={size}
        data-guides={guides ? "" : undefined}
        className={cn(ROOT, SIZE[size], className)}
        checkable={checkable}
        items={items}
        paths={paths}
        announcement={
          announcement ??
          (({ type, label }) =>
            ({
              expanded: text.treeExpanded,
              collapsed: text.treeCollapsed,
              loading: text.treeLoading(label),
              "load-failed": text.treeLoadFailed(label),
            })[type])
        }
        pendingAnnouncement={pendingAnnouncement ?? text.loading}
        onExpandedChange={handleExpanded}
        onValueChange={handleValue}
        onCheckedChange={handleChecked}
        {...(props as object)}
      >
        {children ?? (rows ? <TreeItems items={rows as TreeNode[]} /> : null)}
      </TreePrimitive>
    </TreeContext>
  );
}

type TreeItemProps = Omit<
  React.ComponentProps<typeof TreeItemPrimitive>,
  "className" | "render"
> & {
  className?: string;
};

// The row itself is the label inside the item, so a focus ring is drawn on the label when the item
// has focus. It sits inside the row, because a group clips what is drawn outside it while it
// animates. The arbitrary variant reaches only the item's own label, not those of its children.
const ITEM = [
  "group/tree-item outline-transparent",
  "focus-visible:[&>[data-slot=tree-label]]:outline-solid focus-visible:[&>[data-slot=tree-label]]:outline-(length:--ok-ring-width) focus-visible:[&>[data-slot=tree-label]]:outline-(--ok-ring-color) focus-visible:[&>[data-slot=tree-label]]:-outline-offset-2",
].join(" ");

/**
 * One row and everything under it. Give it a unique `value`; put its text in a `TreeItemLabel` and
 * its children in a `TreeGroup`, which makes it a branch. `branch` makes one whose children load
 * later. A disabled item cannot be selected, checked, opened or run, and keeps focus, so a screen
 * reader still finds it.
 */
function TreeItem({ className, ...props }: TreeItemProps) {
  return <TreeItemPrimitive className={cn(ITEM, className)} {...props} />;
}

type TreeItemLabelProps = Omit<
  React.ComponentProps<typeof TreeItemLabelPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode | ((state: TreeItemState) => React.ReactNode);
  /**
   * Keeps the room of an arrow at the start of a row that is not a branch, so the text of a leaf
   * lines up with its siblings that have one. Default `true`.
   */
  leafSpace?: boolean;
};

// The row is as wide as the tree and indented by padding, so the selected fill and the hover reach
// both edges and only the content moves in. The padding is logical, and the level comes from the
// `--tree-level` that UI SDK sets on every item.
const LABEL = [
  "group/tree-label ok-text relative flex w-full min-w-0 cursor-pointer select-none items-center gap-1.5 no-underline",
  "min-h-(--ok-tree-row) pointer-coarse:min-h-(--ok-hit-min) rounded-(--ok-radius-control) pe-2",
  "ps-[calc(var(--ok-tree-pad)+(var(--tree-level)-1)*var(--ok-tree-indent))]",
  "text-foreground transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out)",
  "hover:bg-(--ok-fill-1) data-selected:bg-(--ok-fill-3) data-selected:font-medium",
  "data-current:bg-(--ok-fill-3) data-current:font-medium",
  "data-disabled:cursor-not-allowed data-disabled:opacity-(--ok-disabled-opacity) data-disabled:hover:bg-transparent",
  "forced-colors:data-selected:bg-[Highlight] forced-colors:data-selected:text-[HighlightText]",
].join(" ");

/**
 * The row: its arrow, checkbox, icon and text, and what names the item. A branch under pending
 * work (an `onAction` that returns a Promise) shows a spinner at its end. Render it as a link
 * (`render={<a href="…" />}`) to make the item one; the link leaves the tab order to the item.
 * Its children may be a function of the item's state.
 */
function TreeItemLabel({ className, children, leafSpace = true, ...props }: TreeItemLabelProps) {
  return (
    <TreeItemLabelPrimitive className={cn(LABEL, className)} {...props}>
      {(state: TreeItemState) => (
        <>
          {leafSpace && !state.branch ? (
            <span aria-hidden="true" className="size-(--ok-tree-icon) shrink-0" />
          ) : null}
          {typeof children === "function" ? children(state) : children}
          {state.pending ? <TreeSpinner /> : null}
        </>
      )}
    </TreeItemLabelPrimitive>
  );
}

function TreeSpinner() {
  return (
    <Icon
      icon={LoadingIcon}
      data-slot="tree-spinner"
      className="size-(--ok-tree-icon) shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
    />
  );
}

type TreeItemIndicatorProps = Omit<
  React.ComponentProps<typeof TreeItemIndicatorPrimitive>,
  "className" | "children"
> & {
  className?: string;
  children?: React.ReactNode | ((state: TreeItemState) => React.ReactNode);
};

// The arrow is drawn pointing down and turned to the start side while the branch is closed, so one
// glyph serves both directions and it ends the same way up when the branch opens. The quarter turn
// is a transition that reduced motion removes.
const INDICATOR = [
  "group/tree-indicator flex size-(--ok-tree-icon) shrink-0 items-center justify-center text-muted-foreground",
  "data-failed:text-destructive",
].join(" ");

const CHEVRON =
  "size-full -rotate-90 transition-transform duration-(--ok-dur-menu) ease-(--ok-ease-out) group-data-expanded/tree-indicator:rotate-0 rtl:rotate-90 rtl:group-data-expanded/tree-indicator:rotate-0 motion-reduce:transition-none";

/**
 * The arrow that opens and closes a branch. Pressing it never selects the item. While the
 * branch loads its children it is a spinner, and after a failed load a retry arrow: pressing it
 * tries again. Alt or Option expands everything inside the branch.
 */
function TreeItemIndicator({ className, children, ...props }: TreeItemIndicatorProps) {
  return (
    <TreeItemIndicatorPrimitive className={cn(INDICATOR, className)} {...props}>
      {(state: TreeItemState) =>
        children !== undefined ? (
          typeof children === "function" ? (
            children(state)
          ) : (
            children
          )
        ) : state.loading ? (
          <Icon icon={LoadingIcon} className="size-full animate-spin motion-reduce:animate-none" />
        ) : state.failed ? (
          <Icon icon={RefreshIcon} className="size-full" />
        ) : (
          <Icon icon={ChevronDownIcon} className={CHEVRON} />
        )
      }
    </TreeItemIndicatorPrimitive>
  );
}

type TreeItemCheckboxProps = Omit<
  React.ComponentProps<typeof TreeItemCheckboxPrimitive>,
  "className" | "children"
> & { className?: string };

const CHECKBOX = [
  "group/tree-checkbox relative inline-flex size-(--ok-choice-size-md) shrink-0 items-center justify-center",
  "[--ok-edge:var(--border-strong,var(--border))] rounded-(--ok-radius-check) border border-transparent bg-(--ok-fill-strong) text-primary-foreground contrast-more:border-(--ok-edge)",
  "transition-[background-color,border-color] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  "data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
  "forced-colors:data-checked:bg-[Highlight] forced-colors:data-indeterminate:bg-[Highlight]",
].join(" ");

// The check and the dash are two paths of one length each; the one the state asks for is drawn on.
const DRAW =
  "[stroke-dasharray:1_2] transition-[stroke-dashoffset] duration-(--ok-dur-draw) ease-(--ok-ease-out) motion-reduce:transition-none";

/**
 * The item's checkbox, with `checkable` on the tree. It is the look of the state, not a control of
 * its own: a click on it, or Space on the item, checks the item, and a screen reader hears the
 * item's checked state. Checking a branch checks everything in it, and a partly checked branch is
 * mixed.
 */
function TreeItemCheckbox({ className, ...props }: TreeItemCheckboxProps) {
  return (
    <TreeItemCheckboxPrimitive className={cn(CHECKBOX, className)} {...props}>
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-full"
      >
        <path
          d="M3.5 8.5 6.5 11.5 12.5 4.5"
          pathLength={1}
          className={cn(
            DRAW,
            "[stroke-dashoffset:1] group-data-checked/tree-checkbox:[stroke-dashoffset:0]",
          )}
        />
        <path
          d="M4 8H12"
          pathLength={1}
          className={cn(
            DRAW,
            "[stroke-dashoffset:1] group-data-indeterminate/tree-checkbox:[stroke-dashoffset:0]",
          )}
        />
      </svg>
    </TreeItemCheckboxPrimitive>
  );
}

type TreeItemIconProps = React.ComponentProps<"span"> & {
  /** The icon of the row, or of a closed branch. */
  icon: React.ReactNode;
  /** The icon of an open branch. Left out, `icon` stays. */
  openIcon?: React.ReactNode;
};

/**
 * An icon in a row. With `openIcon` it swaps as the branch opens, which the row's own state drives,
 * so it works inside any `TreeItemLabel`. It is decoration: the text is the name.
 */
function TreeItemIcon({ className, icon, openIcon, ...props }: TreeItemIconProps) {
  return (
    <span
      data-slot="tree-icon"
      aria-hidden="true"
      className={cn(
        "flex size-(--ok-tree-icon) shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-full",
        className,
      )}
      {...props}
    >
      {openIcon ? (
        <>
          <span className="contents group-data-expanded/tree-label:hidden">{icon}</span>
          <span className="hidden contents-none group-data-expanded/tree-label:contents">
            {openIcon}
          </span>
        </>
      ) : (
        icon
      )}
    </span>
  );
}

/** The text of a row. It is the item's name, and it is cut with an ellipsis when it is too long. */
function TreeItemText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="tree-text" className={cn("min-w-0 flex-1 truncate", className)} {...props} />
  );
}

type TreeGroupProps = Omit<
  React.ComponentProps<typeof TreeGroupPrimitive>,
  "className" | "render"
> & {
  className?: string;
};

// The group's height travels from the measured --tree-group-height, which UI SDK keeps at `auto`
// once it is open, so a branch that grows later (a lazy one) is never clipped. It stays mounted
// until the close finishes. The guide is a line of the group's own, down from its first row, at the
// middle of its parent's arrow.
const GROUP = [
  "relative h-(--tree-group-height) overflow-hidden",
  "transition-[height] duration-(--ok-dur-menu) ease-(--ok-ease-out)",
  "data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
  "group-data-guides/tree:before:pointer-events-none group-data-guides/tree:before:absolute group-data-guides/tree:before:inset-y-0 group-data-guides/tree:before:w-px group-data-guides/tree:before:bg-border",
  "group-data-guides/tree:before:start-[calc(var(--ok-tree-pad)+(var(--tree-level)-1)*var(--ok-tree-indent)+var(--ok-tree-icon)/2)]",
].join(" ");

/**
 * The children of a branch. It is in the page while the branch is open and while it animates
 * closed; `keepMounted` keeps it, hidden, so what is inside stays, and `hiddenUntilFound` lets the
 * browser's find in page match its text and open the branch.
 */
function TreeGroup({ className, ...props }: TreeGroupProps) {
  return <TreeGroupPrimitive className={cn(GROUP, className)} {...props} />;
}

/**
 * Draws data items as rows: the arrow of a branch, a checkbox with `checkable`, the icon, the text
 * and what the item brings in `end`, and a group for its children. It is what `items` and `paths`
 * on the tree use, and it is there for a custom layout that keeps OKUI's rows.
 */
function TreeItems({ items }: { items: TreeNode[] }) {
  const { checkable, icons } = React.useContext(TreeContext);
  return items.map((item) => {
    const branch = item.children !== undefined;
    const icon = item.icon ?? (icons ? <Icon icon={branch ? FolderIcon : FileIcon} /> : undefined);
    const openIcon =
      item.openIcon ?? (icons && branch && !item.icon ? <Icon icon={FolderOpenIcon} /> : undefined);
    return (
      <TreeItem key={item.value} value={item.value} disabled={item.disabled} label={item.label}>
        <TreeItemLabel render={item.href ? <a href={item.href} /> : undefined}>
          {branch ? <TreeItemIndicator /> : null}
          {checkable ? <TreeItemCheckbox /> : null}
          {icon ? <TreeItemIcon icon={icon} openIcon={openIcon} /> : null}
          <TreeItemText>{item.label}</TreeItemText>
          {item.end ? (
            <span
              data-slot="tree-end"
              className="ok-step-xs ms-auto shrink-0 text-muted-foreground"
            >
              {item.end}
            </span>
          ) : null}
        </TreeItemLabel>
        {branch ? (
          <TreeGroup>
            <TreeItems items={item.children!} />
          </TreeGroup>
        ) : null}
      </TreeItem>
    );
  });
}

export {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIcon,
  TreeItemIndicator,
  TreeItemLabel,
  TreeItems,
  TreeItemText,
};
export {
  createTreeController,
  toggleTreeChecked,
  treeCheckedStates,
  treeFromPaths,
  visibleTreeRows,
} from "@ui-sdk/react/tree";
export type {
  TreeActionDetails,
  TreeAnnouncement,
  TreeCheckedState,
  TreeCheckStrategy,
  TreeController,
  TreeItemData,
  TreeItemState,
  TreeMode,
  TreeRow,
  TreeValue,
} from "@ui-sdk/react/tree";
export type {
  TreeGroupProps,
  TreeItemCheckboxProps,
  TreeItemIconProps,
  TreeItemIndicatorProps,
  TreeItemLabelProps,
  TreeItemProps,
  TreeNode,
  TreeProps,
};
