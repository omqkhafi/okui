// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import * as realSdk from "@ui-sdk/react/drawer";
import {
  createDrawerController,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerGrip,
  DrawerHandle,
  DrawerHeader,
  DrawerOutlet,
  DrawerShortcut,
  DrawerTitle,
  DrawerTrigger,
} from "../../registry/okui/components/drawer";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// The real parts, copied before anything is mocked: the namespace is live.
const realParts = { ...realSdk };
const source = readFileSync(join(root, "registry/okui/components/drawer.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const content = (html: string) => /<div[^>]*data-slot="drawer-content"[^>]*>/.exec(html)![0];
const classesOf = (tag: string) => attr(tag, "class")!.replaceAll("&amp;", "&").split(" ");

const basic = (
  <Drawer defaultOpen>
    <DrawerTrigger>Open</DrawerTrigger>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Move goal</DrawerTitle>
        <DrawerDescription>Set your daily activity goal.</DrawerDescription>
      </DrawerHeader>
      <DrawerBody>Body</DrawerBody>
      <DrawerFooter>
        <DrawerClose>Cancel</DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
);

describe("Drawer on the server (the real UI SDK)", () => {
  test("the trigger advertises a dialog and the content is that dialog, named and described", () => {
    const html = server(basic);
    const trigger = /<button[^>]*data-slot="drawer-trigger"[^>]*>/.exec(html)![0];
    expect(trigger).toContain('aria-haspopup="dialog"');
    expect(content(html)).toContain('role="dialog"');
    expect(attr(content(html), "aria-labelledby")).toBe(
      attr(/<h2[^>]*data-slot="drawer-title"[^>]*>/.exec(html)![0], "id"),
    );
    expect(/<p[^>]*data-slot="drawer-description"[^>]*>/.exec(html)![0]).toContain("id=");
  });

  test("a closed drawer is not in the page, and keepMounted leaves it there", () => {
    const closed = server(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>Hi</DrawerContent>
      </Drawer>,
    );
    expect(closed).not.toContain('data-slot="drawer-content"');
    const kept = server(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent keepMounted>Hi</DrawerContent>
      </Drawer>,
    );
    expect(kept).toContain('data-slot="drawer-content"');
  });

  test("the content brings the dim, unless it is told not to", () => {
    expect(server(basic)).toContain('data-slot="drawer-backdrop"');
    const without = server(
      <Drawer defaultOpen>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent backdrop={false}>Hi</DrawerContent>
      </Drawer>,
    );
    expect(without).not.toContain('data-slot="drawer-backdrop"');
  });

  test("the sheet is the modal level: the modal surface, exactly shadow-xl, the overlay hairline and the contrast edge", () => {
    const classes = classesOf(content(server(basic)));
    // One flat surface: no variant, no depth, no other shadow and no lit edge.
    expect(classes.filter((name) => /^shadow-/.test(name))).toEqual(["shadow-xl"]);
    expect(classes.some((name) => /lit/.test(name))).toBe(false);
    for (const name of [
      "ok-text",
      "ok-edge-contrast",
      "bg-(--ok-surface-modal)",
      "z-(--ok-z-overlay)",
      "border-(--ok-edge-overlay)",
      "text-popover-foreground",
      "shadow-xl",
      "gap-(--ok-drawer-gap)",
      "py-(--ok-drawer-pad)",
      "[--ok-radius-outer:var(--ok-radius-surface-lg)]",
      "[--ok-inset:var(--ok-drawer-pad)]",
      "data-[side=bottom]:rounded-t-(--ok-radius-surface-lg)",
      "data-[side=top]:rounded-b-(--ok-radius-surface-lg)",
      "data-[side=bottom]:border-t",
    ]) {
      expect(classes).toContain(name);
    }
  });

  test("the edge that faces the page follows the direction, for a sheet from a physical side", () => {
    const classes = classesOf(content(server(basic)));
    for (const name of [
      "data-[side=left]:ltr:border-e",
      "data-[side=left]:rtl:border-s",
      "data-[side=right]:ltr:border-s",
      "data-[side=right]:rtl:border-e",
    ]) {
      expect(classes).toContain(name);
    }
  });

  test("size is data on the content and classes on it, and there is no variant", () => {
    const html = server(
      <Drawer defaultOpen side="end">
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent size="lg">Hi</DrawerContent>
      </Drawer>,
    );
    const tag = content(html);
    expect(attr(tag, "data-size")).toBe("lg");
    expect(tag).not.toContain("data-variant");
    const classes = classesOf(tag);
    expect(classes).toContain("data-[side=left]:w-96");
  });

  test("a className after the defaults replaces a conflicting default", () => {
    const html = server(
      <Drawer defaultOpen>
        <DrawerTrigger>x</DrawerTrigger>
        <DrawerContent className="bg-card h-96">Hi</DrawerContent>
      </Drawer>,
    );
    const classes = classesOf(content(html));
    expect(classes).toContain("bg-card");
    expect(classes).not.toContain("bg-(--ok-surface-modal)");
    expect(classes).toContain("h-96");
  });

  test("the grip is decorative, and the handle is a named button, in the page's language", () => {
    const grip = server(basic);
    expect(grip).toMatch(/<div[^>]*aria-hidden="true"[^>]*data-slot="drawer-grip"/);
    expect(grip).not.toContain('data-slot="drawer-handle"');
    const element = (
      <Drawer defaultOpen snapPoints={[0.5, 1]}>
        <DrawerTrigger>x</DrawerTrigger>
        <DrawerContent handle="button">Hi</DrawerContent>
      </Drawer>
    );
    const handle = /<button[^>]*data-slot="drawer-handle"[^>]*>/.exec(server(element))![0];
    expect(attr(handle, "aria-label")).toBe(en.drawerHandle);
    const arabic = /<button[^>]*data-slot="drawer-handle"[^>]*>/.exec(
      server(<MessagesProvider lang="ar">{element}</MessagesProvider>),
    )![0];
    expect(attr(arabic, "aria-label")).toBe(ar.drawerHandle);
    const none = server(
      <Drawer defaultOpen>
        <DrawerTrigger>x</DrawerTrigger>
        <DrawerContent handle={false}>Hi</DrawerContent>
      </Drawer>,
    );
    expect(none).not.toContain('data-slot="drawer-grip"');
    expect(none).not.toContain('data-slot="drawer-handle"');
  });

  test("a sheet steps back as one opened from inside it rises, and not under reduced motion", () => {
    const classes = classesOf(content(server(basic)));
    expect(classes).toContain("[scale:calc(1-var(--drawer-stack,0)*0.04)]");
    expect(classes).toContain("motion-reduce:[scale:none]");
  });

  test("the grip and the handle are for a sheet from the top or the bottom only", () => {
    expect(source).toContain("group-data-[side=left]/drawer:hidden");
    expect(source).toContain("group-data-[side=right]/drawer:hidden");
    expect(source).toContain("group-data-[side=top]/drawer:order-last");
  });

  test("showClose adds a named close button and makes room for it in the title", () => {
    const element = (
      <Drawer defaultOpen>
        <DrawerTrigger>x</DrawerTrigger>
        <DrawerContent showClose>
          <DrawerTitle>t</DrawerTitle>
        </DrawerContent>
      </Drawer>
    );
    const html = server(element);
    expect(html).toContain(`aria-label="${en.drawerClose}"`);
    expect(classesOf(content(html))).toContain("[--ok-drawer-title-end:var(--ok-control-md)]");
    expect(classesOf(/<button[^>]*aria-label="Close"[^>]*>/.exec(html)![0])).toContain(
      "end-(--ok-space-inset-sm)",
    );
    const arabic = server(<MessagesProvider lang="ar">{element}</MessagesProvider>);
    expect(arabic).toContain(`aria-label="${ar.drawerClose}"`);
    expect(server(basic)).not.toContain(`aria-label="${en.drawerClose}"`);
  });

  test("the header, the body and the footer share one padding at the sides", () => {
    const html = server(basic);
    for (const slot of ["drawer-header", "drawer-body", "drawer-footer"]) {
      const tag = new RegExp(`<div[^>]*data-slot="${slot}"[^>]*>`).exec(html)![0];
      expect(classesOf(tag)).toContain("px-(--ok-drawer-pad)");
    }
    expect(classesOf(content(html))).toContain("py-(--ok-drawer-pad)");
  });

  test("the body is the part that scrolls, between the header and the footer", () => {
    const tag = /<div[^>]*data-slot="drawer-body"[^>]*>/.exec(server(basic))![0];
    const classes = classesOf(tag);
    for (const name of ["min-h-0", "flex-1", "overflow-y-auto", "overscroll-contain"]) {
      expect(classes).toContain(name);
    }
  });

  test("the footer is a column on a narrow sheet and a row at the end of the line on a wide one", () => {
    const tag = /<div[^>]*data-slot="drawer-footer"[^>]*>/.exec(server(basic))![0];
    const classes = classesOf(tag);
    for (const name of ["flex-col-reverse", "sm:flex-row", "sm:justify-end", "mt-auto"]) {
      expect(classes).toContain(name);
    }
  });

  test("the shortcut keeps its own direction", () => {
    const html = server(
      <Drawer>
        <DrawerTrigger shortcut="mod+j">
          Open <DrawerShortcut />
        </DrawerTrigger>
      </Drawer>,
    );
    expect(html).toContain('aria-keyshortcuts="');
    expect(/<span[^>]*data-slot="drawer-shortcut"[^>]*>/.exec(html)![0]).toContain('dir="ltr"');
  });

  test("the grip and the handle can be placed by hand", () => {
    expect(server(<DrawerGrip />)).toContain('data-slot="drawer-grip"');
    expect(typeof DrawerHandle).toBe("function");
  });

  test("the outlet follows the sheet and rounds with the theme's surface radius", () => {
    expect(source).toContain('borderRadius: ["0px", "var(--ok-radius-surface-lg)"]');
    expect(typeof DrawerOutlet).toBe("function");
  });

  test("the controller is the UI SDK's", () => {
    const controller = createDrawerController<string, "ok">();
    expect(controller).toBeDefined();
    expect(createDrawerController).toBe(realParts.createDrawerController);
  });
});

describe("with a recording UI SDK", () => {
  type Props = Record<string, unknown>;
  const seen = { root: [] as Props[] };
  const render = (element: React.ReactElement) => {
    seen.root.length = 0;
    renderToString(element);
  };

  beforeAll(() => {
    mock.module("@ui-sdk/react/drawer", () => ({
      ...realParts,
      Drawer: (props: Props) => (seen.root.push(props), null),
    }));
  });
  afterAll(() => {
    mock.module("@ui-sdk/react/drawer", () => realParts);
  });

  test("every option of the root reaches UI SDK unchanged", () => {
    const calls: unknown[][] = [];
    const onOpenChange = (...args: unknown[]) => void calls.push(args);
    render(
      <Drawer
        side="start"
        snapPoints={[0.25, 0.5, 1]}
        defaultSnapPoint={0.5}
        modal="trap-focus"
        modalAbove={0.25}
        dismissible={false}
        closeOnOutsidePress
        expandOnScroll
        driver="pointer"
        preventEdgeSwipe
        themeColor
        onOpenChange={onOpenChange}
      >
        x
      </Drawer>,
    );
    const props = seen.root[0]!;
    expect(props.side).toBe("start");
    expect(props.snapPoints).toEqual([0.25, 0.5, 1]);
    expect(props.defaultSnapPoint).toBe(0.5);
    expect(props.modal).toBe("trap-focus");
    expect(props.modalAbove).toBe(0.25);
    expect(props.dismissible).toBe(false);
    expect(props.closeOnOutsidePress).toBe(true);
    expect(props.expandOnScroll).toBe(true);
    expect(props.driver).toBe("pointer");
    expect(props.preventEdgeSwipe).toBe(true);
    expect(props.themeColor).toBe(true);
    // The handler is wrapped, to report a person's open and close to the feedback seam, and is
    // called with the same arguments.
    const details = { source: "programmatic" };
    (props.onOpenChange as (...args: unknown[]) => void)(true, details);
    expect(calls).toEqual([[true, details]]);
  });

  test("what screen readers hear while a Close action runs is in the page's language, unless set", () => {
    render(<Drawer>x</Drawer>);
    expect(seen.root[0]!.pendingAnnouncement).toBe(en.drawerPending);
    render(
      <MessagesProvider lang="ar">
        <Drawer>x</Drawer>
      </MessagesProvider>,
    );
    expect(seen.root[0]!.pendingAnnouncement).toBe(ar.drawerPending);
    render(<Drawer pendingAnnouncement="Saving">x</Drawer>);
    expect(seen.root[0]!.pendingAnnouncement).toBe("Saving");
  });
});

describe("shipped source", () => {
  test("starts with the SPDX line and uses client components", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
    expect(source).toContain('"use client";');
  });

  test("uses logical classes only", () => {
    expect(source).not.toMatch(
      /["' `:](?:-?(?:ml|mr|pl|pr)-|left-|right-|text-left|text-right|rounded-[lr]\b|border-[lr]\b|rounded-t[lr]\b)/,
    );
  });

  test("every corner is a radius of the theme, never a fixed value", () => {
    const radii = source.match(/rounded-[a-z-]*(?:\([^)]*\)|\[[^\]]*\])|rounded-[a-z-]+/g) ?? [];
    expect(radii.length).toBeGreaterThan(0);
    for (const radius of radii) {
      expect(radius).toMatch(/--ok-radius-|rounded-(?:t|b|s|e)-|rounded-inner/);
      expect(radius).not.toMatch(/rounded-(?:sm|md|lg|xl|2xl|3xl)\b/);
    }
  });

  test("takes no text of its own: the names are messages, in both languages", () => {
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
    expect(en.drawerClose).toBe("Close");
    expect(ar.drawerClose).toBe("إغلاق");
    expect(ar.drawerHandle).toMatch(/[ء-ي]/);
    expect(ar.drawerPending).toMatch(/[ء-ي]/);
  });

  test("moves with the UI SDK's own motion, not a motion library", () => {
    expect(source).not.toMatch(/from "motion/);
  });

  test("takes its icon from the OKUI set", () => {
    expect(source).toContain('from "@/lib/okui/icons/');
  });
});
