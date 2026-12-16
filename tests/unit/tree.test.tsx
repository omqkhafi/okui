// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  createTreeController,
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIcon,
  TreeItemIndicator,
  TreeItemLabel,
  TreeItemText,
  treeFromPaths,
  type TreeNode,
} from "../../registry/okui/components/tree";
import { ar, en } from "../../registry/okui/lib/messages";
import { findPhysical } from "./helpers/physical";

const source = readFileSync("registry/okui/components/tree.tsx", "utf8");

const files: TreeNode[] = [
  {
    value: "src",
    label: "src",
    children: [
      { value: "src/index.ts", label: "index.ts" },
      { value: "src/lib", label: "lib", children: [{ value: "src/lib/a.ts", label: "a.ts" }] },
    ],
  },
  { value: "legacy", label: "legacy", disabled: true },
  { value: "docs", label: "Docs", href: "#docs" },
];

const html = (props: Partial<React.ComponentProps<typeof Tree>> = {}) =>
  renderToStaticMarkup(<Tree aria-label="Files" items={files} {...props} />);

describe("Tree on the server (the real UI SDK)", () => {
  test("is a tree with one row per item, each with its level and place among its siblings", () => {
    const out = html();
    expect(out).toContain('role="tree"');
    expect(out).toContain('aria-label="Files"');
    expect(out.match(/role="treeitem"/g)).toHaveLength(3);
    expect(out).toContain('aria-level="1"');
    expect(out).toContain('aria-setsize="3"');
    expect(out).toContain('aria-posinset="1"');
    expect(out).toContain('aria-posinset="3"');
  });

  test("a branch says whether it is open, and a leaf says nothing", () => {
    const out = html();
    expect(out).toMatch(/data-slot="tree-item"[^>]*aria-expanded="false"/);
    expect(out.match(/aria-expanded=/g)).toHaveLength(1);
    expect(html({ defaultExpanded: ["src"] })).toContain('aria-expanded="true"');
  });

  test("closed branches keep their children out of the page, open ones show them in a group", () => {
    const closed = html();
    expect(closed).not.toContain("index.ts");
    expect(closed).not.toContain('role="group"');
    const open = html({ defaultExpanded: ["src", "src/lib"] });
    expect(open).toContain("index.ts");
    expect(open).toContain("a.ts");
    expect(open).toContain('role="group"');
    expect(open).toContain('aria-level="3"');
  });

  test("keepMounted and hiddenUntilFound keep closed groups in the page, hidden", () => {
    expect(html({ keepMounted: true })).toContain("index.ts");
    const found = html({ hiddenUntilFound: true });
    expect(found).toContain("index.ts");
    expect(found).toContain("hidden");
  });

  test("the selected row is aria-selected, and with no selection mode there is no aria-selected", () => {
    const out = html({ defaultValue: "docs" });
    expect(out.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html({ mode: "none" })).not.toContain("aria-selected");
    const many = html({ mode: "multiple", defaultValue: ["docs", "legacy"] });
    expect(many.match(/aria-selected="true"/g)).toHaveLength(2);
  });

  test("the tree is one tab stop: the selected row has it, else the first", () => {
    const first = html();
    expect(first.match(/tabindex="0"/g)).toHaveLength(1);
    expect(first.match(/tabindex="-1"/g)).toHaveLength(2);
    const selected = html({ defaultValue: "docs" });
    expect(selected).toMatch(/tabindex="0"[^>]*>(?:(?!role="treeitem").)*Docs/s);
  });

  test("a disabled row says so and still takes focus", () => {
    const out = html();
    expect(out).toContain("data-disabled");
    expect(out).toContain('aria-disabled="true"');
    expect(out).not.toContain('tabindex="-1" disabled');
  });

  test("current marks the row of the page and opens its ancestors", () => {
    const out = html({ current: "src/lib/a.ts", mode: "none" });
    expect(out).toContain('aria-current="page"');
    expect(out).toContain("a.ts");
    expect(out.match(/aria-expanded="true"/g)).toHaveLength(2);
  });

  test("an item with an href is a link, and pending work shows nowhere until an action runs", () => {
    const out = html({ mode: "none" });
    expect(out).toMatch(/<a [^>]*href="#docs"[^>]*data-slot="tree-label"/);
    expect(out).not.toContain('data-slot="tree-spinner"');
  });

  test("paths become folders first and files, and a trailing slash is an empty folder", () => {
    const out = renderToStaticMarkup(
      <Tree aria-label="Project" paths={["b.txt", "src/a.ts", "tests/"]} />,
    );
    expect(out.indexOf(">src<")).toBeLessThan(out.indexOf(">tests<"));
    expect(out.indexOf(">tests<")).toBeLessThan(out.indexOf(">b.txt<"));
    expect(out.match(/aria-expanded="false"/g)).toHaveLength(2);
    expect(treeFromPaths(["x/y.ts"])[0]?.children?.[0]?.value).toBe("x/y.ts");
  });

  test("icons draw a folder for a branch and a file for a leaf, and an item can bring its own", () => {
    const plain = html({ defaultExpanded: ["src"] });
    expect(plain).not.toContain('data-slot="tree-icon"');
    const withIcons = html({ icons: true, defaultExpanded: ["src"] });
    expect(withIcons).toContain('data-slot="tree-icon"');
    const own = renderToStaticMarkup(
      <Tree
        aria-label="x"
        items={[{ value: "a", label: "A", icon: <svg data-mine="" /> }]}
        icons
      />,
    );
    expect(own).toContain("data-mine");
  });

  test("the arrow is on a branch, and a leaf keeps its room", () => {
    const out = html({ defaultExpanded: ["src"] });
    expect(out.match(/data-slot="tree-indicator"/g)).toHaveLength(2);
    expect(out).toContain("size-(--ok-tree-icon) shrink-0");
  });

  test("checkable gives every row a checkbox with a mixed state for a partly checked branch", () => {
    const out = html({
      checkable: true,
      mode: "none",
      defaultChecked: ["src/index.ts"],
      defaultExpanded: ["src"],
    });
    expect(out.match(/data-slot="tree-checkbox"/g)).toHaveLength(5);
    expect(out).toContain('aria-checked="mixed"');
    expect(out).toContain('aria-checked="true"');
    expect(out).toContain("data-indeterminate");
    expect(html()).not.toContain('data-slot="tree-checkbox"');
  });

  test("checking a branch checks everything in it, by the strategy", () => {
    const leaf = html({
      checkable: true,
      defaultChecked: ["src"],
      defaultExpanded: ["src", "src/lib"],
    });
    expect(leaf.match(/aria-checked="true"/g)).toHaveLength(4);
    const controller = createTreeController();
    expect(typeof controller.reveal).toBe("function");
  });

  test("the size and the guides are set on the root", () => {
    expect(html()).toContain('data-size="default"');
    // The height of a row is a step of the row ladder.
    expect(html({ size: "sm" })).toContain("[--ok-tree-row:var(--ok-row-sm)]");
    expect(html()).toContain("[--ok-tree-row:var(--ok-row-md)]");
    expect(html({ size: "lg" })).toContain("[--ok-tree-row:var(--ok-row-lg)]");
    expect(html()).not.toContain("data-guides");
    expect(html({ guides: true })).toContain("data-guides");
  });

  test("the parts compose a layout of your own", () => {
    const out = renderToStaticMarkup(
      <Tree aria-label="Mine" defaultExpanded={["a"]}>
        <TreeItem value="a">
          <TreeItemLabel>
            <TreeItemIndicator />
            <TreeItemCheckbox />
            <TreeItemIcon icon={<i data-closed="" />} openIcon={<i data-open="" />} />
            <TreeItemText>Alpha</TreeItemText>
          </TreeItemLabel>
          <TreeGroup>
            <TreeItem value="b">
              <TreeItemLabel>
                <TreeItemText>Beta</TreeItemText>
              </TreeItemLabel>
            </TreeItem>
          </TreeGroup>
        </TreeItem>
      </Tree>,
    );
    expect(out).toContain('data-slot="tree-text"');
    expect(out).toContain("data-closed");
    expect(out).toContain("data-open");
    expect(out).toContain("Beta");
    expect(out).toContain('role="group"');
  });
});

describe("Tree source", () => {
  test("starts with the SPDX line and uses logical sides only", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "tree.tsx")).toEqual([]);
    expect(source).toContain("ps-[calc(");
    expect(source).toContain("pe-2");
    expect(source).toContain("before:start-[calc(");
  });

  test("every corner comes from a radius token of the theme", () => {
    for (const match of source.matchAll(/\brounded(?:-[a-z]+)?-?([^\s"'`]*)/g)) {
      expect(`rounded${match[0].slice(7)}`).toMatch(/^rounded-\(--ok-radius-[a-z-]+\)$/);
    }
    expect(source).not.toMatch(
      /\[\s*border-radius|rounded-\[|rounded-(sm|md|lg|xl|2xl|full|none)\b/,
    );
  });

  test("colors come from the theme, never a literal", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgb\(|\bhsl\(|\boklch\(/);
    // Hover is a step of fill, the selected row two steps deeper; no inverted block.
    expect(source).toContain("hover:bg-(--ok-fill-1)");
    expect(source).toContain("data-selected:bg-(--ok-fill-3)");
    expect(source).not.toContain("bg-accent");
    expect(source).toContain("text-muted-foreground");
  });

  test("the arrow, the group and the spinner stand still under reduced motion", () => {
    expect(source).toContain("motion-reduce:transition-none");
    expect(source).toContain("motion-reduce:animate-none");
    expect((source.match(/transition-\[height\]/g) ?? []).length).toBe(1);
    expect(source).toContain("data-starting-style:h-0");
    expect(source).toContain("data-ending-style:h-0");
  });

  test("the arrow is drawn once and turned, so it points the same way up in both directions", () => {
    expect(source).toContain("-rotate-90");
    expect(source).toContain("rtl:rotate-90");
    expect(source).toContain("group-data-expanded/tree-indicator:rotate-0");
  });

  test("icons are OKUI icons, through Icon", () => {
    expect(source).toContain('from "@/lib/okui/icons/');
    expect(source).not.toMatch(/lucide|@hugeicons/);
    expect(source).toContain('from "@/components/okui/icon"');
  });

  test("words come from the messages, never from the source", () => {
    expect(source).toContain("text.treeLoading(label)");
    expect(source).toContain("text.treeLoadFailed(label)");
    expect(source).toContain('warnOnce("treeNeedsName")');
    expect(source).not.toMatch(/"(Loading|Expanded|Collapsed)"/);
  });
});

describe("Tree messages", () => {
  test("have words in both languages, and the Arabic is Arabic", () => {
    for (const messages of [en, ar]) {
      expect(messages.treeNeedsName.length).toBeGreaterThan(10);
      expect(messages.treeLoading("x")).toContain("x");
      expect(messages.treeLoadFailed("x")).toContain("x");
      expect(messages.treeExpanded).not.toBe("");
      expect(messages.treeCollapsed).not.toBe("");
    }
    expect(ar.treeLoading("x")).toMatch(/[؀-ۿ]/);
    expect(ar.treeLoadFailed("x")).toMatch(/[؀-ۿ]/);
    expect(ar.treeExpanded).toMatch(/[؀-ۿ]/);
  });
});
