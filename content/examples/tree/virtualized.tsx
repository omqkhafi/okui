"use client";

import * as React from "react";

import {
  Tree,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
  TreeItemText,
  visibleTreeRows,
  type TreeItemData,
} from "@/components/okui/tree";

const items: TreeItemData[] = Array.from({ length: 100 }, (_, folder) => ({
  value: `folder-${folder + 1}`,
  label: `Folder ${folder + 1}`,
  children: Array.from({ length: 100 }, (_, file) => ({
    value: `folder-${folder + 1}/file-${file + 1}`,
    label: `File ${file + 1}.txt`,
  })),
}));

const row = 32;
const height = 288;

// Ten thousand rows, a few dozen in the page. `visibleTreeRows` flattens the open branches, the
// example renders the rows near the viewport and places each one at its index, and the tree still
// reports the whole hierarchy: aria-level, aria-setsize and aria-posinset are right on a flat list.
// `onHighlight` scrolls the row the keyboard moves to into view before it is rendered.
export default function TreeVirtualizedExample() {
  const scroller = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [expanded, setExpanded] = React.useState(["folder-1"]);
  const rows = React.useMemo(() => visibleTreeRows(items, expanded), [expanded]);
  const start = Math.max(0, Math.floor(scrollTop / row) - 4);
  const end = Math.min(rows.length, Math.ceil((scrollTop + height) / row) + 4);
  return (
    <div
      ref={scroller}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      className="h-72 w-72 max-w-full overflow-auto rounded-(--ok-radius-surface) border border-border"
    >
      <Tree
        aria-label="Archive"
        items={items}
        expanded={expanded}
        onExpandedChange={setExpanded}
        onHighlight={(_value, { index }) => {
          const el = scroller.current;
          if (!el) return;
          const top = index * row;
          if (top < el.scrollTop) el.scrollTop = top;
          else if (top + row > el.scrollTop + el.clientHeight) {
            el.scrollTop = top + row - el.clientHeight;
          }
          setScrollTop(el.scrollTop);
        }}
        className="relative"
        style={{ height: rows.length * row }}
      >
        {rows.slice(start, end).map(({ item, index }) => (
          <TreeItem
            key={item.value}
            value={item.value}
            className="absolute inset-x-0"
            style={{ top: index * row }}
          >
            <TreeItemLabel className="pointer-coarse:min-h-(--ok-tree-row)">
              {item.children ? <TreeItemIndicator /> : null}
              <TreeItemText>{item.label}</TreeItemText>
            </TreeItemLabel>
          </TreeItem>
        ))}
      </Tree>
    </div>
  );
}
