// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import * as realHover from "@ui-sdk/react/hover-card";
import * as realSdk from "@ui-sdk/react/popover";
import {
  createHoverCardController,
  createPopoverController,
  Popover,
  PopoverAnchor,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger,
} from "../../registry/okui/components/popover";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// The real parts, copied before anything is mocked: the namespace is live.
const realParts = { ...realSdk };
const realHoverParts = { ...realHover };
const source = readFileSync(join(root, "registry/okui/components/popover.tsx"), "utf8");
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const content = (html: string) => /<div[^>]*data-slot="popover-content"[^>]*>/.exec(html)![0];
const classesOf = (tag: string) => attr(tag, "class")!.replaceAll("&amp;", "&").split(" ");

const basic = (
  <Popover defaultOpen>
    <PopoverTrigger>Share</PopoverTrigger>
    <PopoverContent>
      <PopoverHeader>
        <PopoverTitle>Share this document</PopoverTitle>
        <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
      </PopoverHeader>
      <PopoverFooter>
        <PopoverClose>Cancel</PopoverClose>
      </PopoverFooter>
    </PopoverContent>
  </Popover>
);

describe("Popover on the server (the real UI SDK)", () => {
  test("the trigger is a button that opens a dialog, and the content is that dialog", () => {
    const html = server(basic);
    const trigger = /<button[^>]*data-slot="popover-trigger"[^>]*>/.exec(html)![0];
    expect(trigger).toContain('aria-haspopup="dialog"');
    expect(trigger).toContain('aria-expanded="true"');
    expect(attr(trigger, "aria-controls")).toBe(attr(content(html), "id"));
    expect(content(html)).toContain('role="dialog"');
  });

  test("the title names the dialog and the description describes it, from the first HTML", () => {
    const html = server(basic);
    const title = /<h2[^>]*data-slot="popover-title"[^>]*>/.exec(html)![0];
    const description = /<p[^>]*data-slot="popover-description"[^>]*>/.exec(html)![0];
    expect(attr(content(html), "aria-labelledby")).toBeDefined();
    expect(title).toContain("id=");
    expect(description).toContain("id=");
  });

  test("closed content is not in the page, and keepMounted leaves it there, hidden", () => {
    const closed = server(
      <Popover>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent>Hi</PopoverContent>
      </Popover>,
    );
    expect(closed).not.toContain('data-slot="popover-content"');
    const kept = server(
      <Popover>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent keepMounted>Hi</PopoverContent>
      </Popover>,
    );
    expect(content(kept)).toContain('hidden=""');
  });

  test("the panel is the overlay level: the float surface, exactly shadow-lg and the contrast edge", () => {
    const classes = classesOf(content(server(basic)));
    for (const name of [
      "ok-popup",
      "ok-text",
      "ok-edge-contrast",
      "w-72",
      "bg-(--ok-surface-float)",
      "text-popover-foreground",
      "shadow-lg",
      "rounded-(--ok-radius-surface)",
      "max-h-(--available-height)",
      "overflow-auto",
      "p-(--ok-popover-pad)",
      "gap-(--ok-popover-gap)",
    ]) {
      expect(classes).toContain(name);
    }
    // One flat surface: no look, no depth, no always-on edge, no other shadow and no lit edge.
    expect(classes.filter((name) => /^shadow-/.test(name))).toEqual(["shadow-lg"]);
    expect(classes.some((name) => /lit/.test(name))).toBe(false);
    expect(classes).not.toContain("border");
  });

  test("it sits on the popup layer by token, above a dialog, never by a number", () => {
    const html = server(basic);
    expect(classesOf(content(html))).toContain("z-(--ok-z-popup)");
    expect(source).not.toMatch(/["' ]z-\d/);
  });

  test("it sets the two numbers a part set into it rounds by", () => {
    const classes = classesOf(content(server(basic)));
    expect(classes).toContain("[--ok-radius-outer:var(--ok-radius-surface)]");
    expect(classes).toContain("[--ok-inset:var(--ok-popover-pad)]");
  });

  test("it takes no look and no depth: a leftover prop changes nothing and the maps are gone", () => {
    expect(source).not.toMatch(/useFieldLook|POPUP_EDGE|LIT_EDGE|OwnLook|look-maps/);
    const html = server(
      <Popover defaultOpen {...({ look: "bare", depth: true } as object)}>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Share this document</PopoverTitle>
            <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
          </PopoverHeader>
          <PopoverFooter>
            <PopoverClose>Cancel</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>,
    );
    expect(classesOf(content(html))).toEqual(classesOf(content(server(basic))));
  });

  test("it is shown as a flex column only while shown: a display of its own would defeat `hidden`", () => {
    const classes = classesOf(content(server(basic)));
    expect(classes).toContain("[&:is(:popover-open,:not([popover],[hidden]))]:flex");
    expect(classes).not.toContain("flex");
  });

  test("a sheet fills the width, loses its lower corners, and shows a handle", () => {
    const classes = classesOf(content(server(basic)));
    for (const name of [
      "data-[presentation=sheet]:w-full",
      "data-[presentation=sheet]:max-w-none",
      "data-[presentation=sheet]:rounded-b-none",
      "data-[presentation=sheet]:before:bg-(--ok-fill-4)",
    ]) {
      expect(classes).toContain(name);
    }
  });

  test("a className after the defaults replaces a conflicting default", () => {
    const html = server(
      <Popover defaultOpen>
        <PopoverTrigger>x</PopoverTrigger>
        <PopoverContent className="w-96 p-2">Hi</PopoverContent>
      </Popover>,
    );
    const classes = classesOf(content(html));
    expect(classes).toContain("w-96");
    expect(classes).not.toContain("w-72");
    expect(classes).toContain("p-2");
    expect(classes).not.toContain("p-4");
  });

  test("the arrow is there only when asked for, and a panel with one cannot clip it", () => {
    const plain = server(basic);
    expect(plain).not.toContain('data-slot="popover-arrow"');
    const withArrow = server(
      <Popover defaultOpen>
        <PopoverTrigger>x</PopoverTrigger>
        <PopoverContent arrow>Hi</PopoverContent>
      </Popover>,
    );
    expect(withArrow).toContain('data-slot="popover-arrow"');
    const classes = classesOf(content(withArrow));
    expect(classes).toContain("overflow-visible");
    expect(classes).not.toContain("overflow-auto");
  });

  test("the arrow keeps its own left-to-right direction, so its offsets are the edge's whatever the page", () => {
    const html = server(
      <Popover defaultOpen>
        <PopoverTrigger>x</PopoverTrigger>
        <PopoverContent arrow>Hi</PopoverContent>
      </Popover>,
    );
    const arrow = /<div[^>]*data-slot="popover-arrow"[^>]*>/.exec(html)![0];
    const classes = classesOf(arrow);
    expect(classes).toContain("[direction:ltr]");
    expect(classes).toContain("data-[side=bottom]:start-(--arrow-from)");
    expect(classes).toContain("data-[side=left]:top-(--arrow-from)");
    expect(arrow).toContain('aria-hidden="true"');
  });

  test("the arrow has the panel's edge on the two sides that show", () => {
    const classes = classesOf(
      /<div[^>]*data-slot="popover-arrow"[^>]*>/.exec(
        server(
          <Popover defaultOpen>
            <PopoverTrigger>x</PopoverTrigger>
            <PopoverContent>
              <PopoverArrow />
            </PopoverContent>
          </Popover>,
        ),
      )![0],
    );
    expect(classes).toContain("contrast-more:data-[side=bottom]:border-t");
    expect(classes).toContain("contrast-more:data-[side=bottom]:border-s");
    expect(classes).toContain("contrast-more:data-[side=top]:border-b");
    expect(classes).toContain("contrast-more:data-[side=top]:border-e");
    expect(classes).toContain("group-data-[presentation=sheet]/popup:hidden");
    // The surface of the body, with an edge only under more contrast.
    expect(classes).toContain("bg-(--ok-surface-float)");
    expect(classes).not.toContain("border-(--ok-edge-overlay)");
    expect(classes).toContain("contrast-more:border-(--border-strong)");
  });

  test("showClose adds a close button named in the language of the page, and leaves room for it", () => {
    const element = (
      <Popover defaultOpen>
        <PopoverTrigger>x</PopoverTrigger>
        <PopoverContent showClose>
          <PopoverTitle>t</PopoverTitle>
        </PopoverContent>
      </Popover>
    );
    const html = server(element);
    expect(html).toContain(`aria-label="${en.popoverClose}"`);
    expect(classesOf(content(html))).toContain("[--ok-popover-title-end:var(--ok-control-sm)]");
    const arabic = server(<MessagesProvider lang="ar">{element}</MessagesProvider>);
    expect(arabic).toContain(`aria-label="${ar.popoverClose}"`);
    expect(arabic).not.toContain(`aria-label="${en.popoverClose}"`);
    expect(server(basic)).not.toContain(`aria-label="${en.popoverClose}"`);
  });

  test("the close button sits at the end of the corner, so it moves with the page direction", () => {
    const html = server(
      <Popover defaultOpen>
        <PopoverTrigger>x</PopoverTrigger>
        <PopoverContent showClose>Hi</PopoverContent>
      </Popover>,
    );
    const button = /<button[^>]*aria-label="Close"[^>]*>/.exec(html)![0];
    const classes = classesOf(button);
    expect(classes).toContain("end-(--ok-space-inset-xs)");
    expect(classes).toContain("top-(--ok-space-inset-xs)");
  });

  test("the shortcut sits in the trigger with the keys of the platform, left to right and hidden", () => {
    const html = server(
      <Popover>
        <PopoverTrigger shortcut="mod+i">
          Invite
          <PopoverShortcut />
        </PopoverTrigger>
        <PopoverContent>Hi</PopoverContent>
      </Popover>,
    );
    expect(/<button[^>]*>/.exec(html)![0]).toContain('aria-keyshortcuts="Control+I"');
    const keys = /<span[^>]*data-slot="popover-shortcut"[^>]*>/.exec(html)![0];
    expect(attr(keys, "dir")).toBe("ltr");
    expect(attr(keys, "aria-hidden")).toBe("true");
    expect(classesOf(keys)).toContain("ms-2");
  });

  test("an Arabic page does not turn the digits of a shortcut into Arabic-Indic ones", () => {
    const html = server(
      <div lang="ar" dir="rtl">
        <Popover>
          <PopoverTrigger shortcut="mod+1">
            <PopoverShortcut />
          </PopoverTrigger>
          <PopoverContent>Hi</PopoverContent>
        </Popover>
      </div>,
    );
    expect(html).not.toMatch(/[٠-٩۰-۹]/);
  });

  test("the anchor is a plain div that keeps its own props", () => {
    const html = server(
      <Popover>
        <PopoverAnchor className="flex" data-x="1">
          <PopoverTrigger>x</PopoverTrigger>
        </PopoverAnchor>
        <PopoverContent>Hi</PopoverContent>
      </Popover>,
    );
    const anchor = /<div[^>]*data-slot="popover-anchor"[^>]*>/.exec(html)![0];
    expect(attr(anchor, "class")).toBe("flex");
    expect(attr(anchor, "data-x")).toBe("1");
  });

  test("header and footer lay their children out in a column and a row at the end", () => {
    const html = server(basic);
    expect(classesOf(/<div[^>]*data-slot="popover-header"[^>]*>/.exec(html)![0])).toEqual(
      expect.arrayContaining(["flex", "flex-col", "gap-(--ok-space-stack-xs)"]),
    );
    expect(classesOf(/<div[^>]*data-slot="popover-footer"[^>]*>/.exec(html)![0])).toEqual(
      expect.arrayContaining(["flex", "justify-end", "gap-(--ok-space-stack-sm)"]),
    );
  });

  test("a trigger outside the popover connects through a controller, and the controller is exported", () => {
    expect(createPopoverController).toBe(realParts.createPopoverController);
    const controller = createPopoverController<{ id: number }>();
    const html = server(
      <>
        <PopoverTrigger controller={controller} payload={{ id: 1 }}>
          Edit
        </PopoverTrigger>
        <Popover controller={controller}>
          <PopoverContent<{ id: number }>>
            {(state) => <p>{state.payload?.id ?? "none"}</p>}
          </PopoverContent>
        </Popover>
      </>,
    );
    expect(html).toContain("<button");
    expect(html).toContain("Edit");
  });
});

// A recording stand-in for the UI SDK root and content, to read the props OKUI gives them. The real
// parts are put back after, so no other file sees it.
const card = (props: Record<string, unknown> = {}, contentProps: Record<string, unknown> = {}) => (
  <Popover trigger="hover" defaultOpen {...props}>
    <PopoverTrigger href="/people/hollis">@hollis</PopoverTrigger>
    <PopoverContent {...contentProps}>
      <PopoverTitle>Hollis Grant</PopoverTitle>
      <PopoverDescription>Design engineer.</PopoverDescription>
    </PopoverContent>
  </Popover>
);

describe('Popover as a Hover Card (trigger="hover", the real UI SDK)', () => {
  test("the trigger is a link that stays a link, with the look of one", () => {
    const html = server(card());
    const link = /<a[^>]*data-slot="hover-card-trigger"[^>]*>/.exec(html)![0];
    expect(attr(link, "href")).toBe("/people/hollis");
    expect(link).not.toContain("<button");
    expect(classesOf(link)).toContain("underline-offset-4");
    expect(html).not.toContain('aria-haspopup="dialog"');
  });

  test("a render element on the trigger brings its own look, so the link look is not added", () => {
    const html = server(
      <Popover trigger="hover">
        <PopoverTrigger render={<a href="#x" className="mine" />}>x</PopoverTrigger>
        <PopoverContent>y</PopoverContent>
      </Popover>,
    );
    const link = /<a[^>]*data-slot="hover-card-trigger"[^>]*>/.exec(html)![0];
    expect(classesOf(link)).toContain("mine");
    expect(classesOf(link)).not.toContain("underline-offset-4");
  });

  test("the content is the card, not a dialog, in the same surface as a popover", () => {
    const html = server(card());
    const tag = /<div[^>]*data-slot="hover-card-content"[^>]*>/.exec(html)![0];
    expect(tag).not.toContain('role="dialog"');
    const classes = classesOf(tag);
    for (const c of [
      "ok-popup",
      "bg-(--ok-surface-float)",
      "rounded-(--ok-radius-surface)",
      "w-72",
    ]) {
      expect(classes).toContain(c);
    }
    expect(classes).toContain("[&:is(:popover-open,:not([popover],[hidden]))]:flex");
  });

  test("closed, the card is not in the page", () => {
    expect(server(card({ defaultOpen: false }))).not.toContain("Hollis Grant");
  });

  test("the title and the description are plain elements, with the look of the popover's", () => {
    const html = server(card());
    const title = /<h2[^>]*>/.exec(html)![0];
    expect(attr(title, "data-slot")).toBe("popover-title");
    expect(classesOf(title)).toContain("font-semibold");
    expect(html).not.toContain("aria-labelledby");
    expect(classesOf(/<p[^>]*data-slot="popover-description"[^>]*>/.exec(html)![0])).toContain(
      "text-muted-foreground",
    );
  });

  test("the arrow is the card's arrow, with the same classes, and the gap grows for it", () => {
    const html = server(card({}, { arrow: true }));
    const arrow = /<div[^>]*data-slot="hover-card-arrow"[^>]*>/.exec(html)![0];
    expect(classesOf(arrow)).toContain("rotate-45");
    expect(classesOf(arrow)).toContain("[direction:ltr]");
  });

  test("PopoverArrow placed by hand is the card's arrow too", () => {
    const html = server(
      <Popover trigger="hover" defaultOpen>
        <PopoverTrigger href="/x">x</PopoverTrigger>
        <PopoverContent>
          y<PopoverArrow />
        </PopoverContent>
      </Popover>,
    );
    expect(html).toContain('data-slot="hover-card-arrow"');
  });

  test("a close button, a Close part and a shortcut are not rendered in a card", () => {
    const html = server(
      <Popover trigger="hover" defaultOpen>
        <PopoverTrigger href="/x">
          x<PopoverShortcut>⌘I</PopoverShortcut>
        </PopoverTrigger>
        <PopoverContent showClose>
          y<PopoverClose>Cancel</PopoverClose>
        </PopoverContent>
      </Popover>,
    );
    expect(html).not.toContain("popover-close-button");
    expect(html).not.toContain("Cancel");
    expect(html).not.toContain("⌘I");
    expect(html).not.toContain(en.popoverClose + '"');
  });

  test("a press popover next to it is unchanged: a button that opens a dialog", () => {
    const html = server(basic);
    expect(html).toContain('data-slot="popover-trigger"');
    expect(html).not.toContain("hover-card");
  });

  test("a function child gets the open state and the payload, plus the arrow", () => {
    const html = server(
      <Popover trigger="hover" defaultOpen>
        <PopoverTrigger href="/x">x</PopoverTrigger>
        <PopoverContent arrow>
          {(state) => <span>{state.open ? "open" : "closed"}</span>}
        </PopoverContent>
      </Popover>,
    );
    expect(html).toContain("<span>open</span>");
    expect(html).toContain('data-slot="hover-card-arrow"');
  });

  test("the hover controller is exported, and a trigger outside the card connects through it", () => {
    const controller = createHoverCardController<{ name: string }>();
    const html = server(
      <>
        <PopoverTrigger
          trigger="hover"
          controller={controller}
          payload={{ name: "Ines" }}
          href="/i"
        >
          @ines
        </PopoverTrigger>
        <Popover trigger="hover" controller={controller}>
          <PopoverContent<{ name: string }>>{(state) => state.payload?.name}</PopoverContent>
        </Popover>
      </>,
    );
    expect(html).toContain("<a ");
    expect(html).toContain("@ines");
    expect(createHoverCardController).toBeTypeOf("function");
  });
});

describe("with a recording UI SDK", () => {
  type Props = Record<string, unknown>;
  const seen = { root: [] as Props[], content: [] as Props[] };
  const render = (element: React.ReactElement) => {
    seen.root.length = seen.content.length = 0;
    renderToString(element);
  };

  beforeAll(() => {
    mock.module("@ui-sdk/react/popover", () => ({
      ...realParts,
      Popover: (props: Props) => (seen.root.push(props), null),
      PopoverContent: (props: Props) => (seen.content.push(props), null),
    }));
  });
  afterAll(() => {
    mock.module("@ui-sdk/react/popover", () => realParts);
  });

  test("every option of the root reaches UI SDK unchanged", () => {
    const onOpenChange = () => {};
    render(
      <Popover
        modal="trap-focus"
        openOnHover
        delay={100}
        closeDelay={50}
        presentation="auto"
        dismissible={false}
        defaultOpen
        onOpenChange={onOpenChange}
      >
        x
      </Popover>,
    );
    expect(seen.root[0]).toMatchObject({
      modal: "trap-focus",
      openOnHover: true,
      delay: 100,
      closeDelay: 50,
      presentation: "auto",
      dismissible: false,
      defaultOpen: true,
      onOpenChange,
    });
  });

  test("the content opens below, centered, 8px away, and keeps 8px from the edges of the window", () => {
    render(<PopoverContent>x</PopoverContent>);
    expect(seen.content[0]).toMatchObject({
      side: "bottom",
      align: "center",
      sideOffset: 8,
      collisionPadding: 8,
      arrowPadding: 12,
    });
  });

  test("with an arrow the gap is 12px, and a gap of your own wins, 0 included", () => {
    render(
      <>
        <PopoverContent arrow>a</PopoverContent>
        <PopoverContent arrow sideOffset={0}>
          b
        </PopoverContent>
        <PopoverContent sideOffset={20}>c</PopoverContent>
      </>,
    );
    expect(seen.content.map((props) => props.sideOffset)).toEqual([12, 0, 20]);
  });

  test("logical sides and aligns go to UI SDK as they are: it follows the page direction", () => {
    const sides = ["inline-start", "inline-end", "start", "end", "left", "right", "top"] as const;
    render(
      <>
        {sides.map((side) => (
          <PopoverContent key={side} side={side} align="end" alignOffset={4}>
            x
          </PopoverContent>
        ))}
      </>,
    );
    expect(seen.content.map((props) => props.side)).toEqual([...sides]);
    expect(seen.content.every((props) => props.align === "end" && props.alignOffset === 4)).toBe(
      true,
    );
  });

  test("the other options of the content reach UI SDK unchanged", () => {
    render(
      <PopoverContent initialFocus="none" finalFocus="none" keepMounted inline container={null}>
        x
      </PopoverContent>,
    );
    expect(seen.content[0]).toMatchObject({
      initialFocus: "none",
      finalFocus: "none",
      keepMounted: true,
      inline: true,
    });
  });

  test("an anchor of your own goes to UI SDK, and without one it is left to the trigger", () => {
    const element = { getBoundingClientRect: () => new DOMRect() };
    render(
      <>
        <PopoverContent anchor={element as never}>a</PopoverContent>
        <PopoverContent>b</PopoverContent>
      </>,
    );
    expect(seen.content[0]!.anchor).toBe(element);
    expect(seen.content[1]!.anchor).toBeUndefined();
  });

  // The elements a content hands UI SDK as children, fragments opened: what is in the panel.
  const parts = (node: React.ReactNode): React.ReactElement[] =>
    React.Children.toArray(node).flatMap((child) => {
      if (!React.isValidElement(child)) return [];
      return child.type === React.Fragment
        ? parts((child.props as { children?: React.ReactNode }).children)
        : [child];
    });
  const hasClose = (nodes: React.ReactElement[]) =>
    nodes.some((node) => node.type === realParts.PopoverClose);
  const hasArrow = (nodes: React.ReactElement[]) =>
    nodes.some((node) => node.type === PopoverArrow);

  test("children given as a function stay a function, and still get the arrow and the close button", () => {
    render(
      <PopoverContent<number> arrow showClose>
        {(s) => <b>{s.payload}</b>}
      </PopoverContent>,
    );
    const children = seen.content[0]!.children as (s: unknown) => React.ReactNode;
    expect(typeof children).toBe("function");
    const nodes = parts(children({ payload: 7 }));
    expect(renderToString(nodes[0]!)).toBe("<b>7</b>");
    expect(hasArrow(nodes)).toBe(true);
    expect(hasClose(nodes)).toBe(true);
  });

  test("plain children are followed by the arrow and the close button only when asked for", () => {
    render(
      <>
        <PopoverContent>a</PopoverContent>
        <PopoverContent arrow showClose>
          b
        </PopoverContent>
      </>,
    );
    const plain = parts(seen.content[0]!.children as React.ReactNode);
    const full = parts(seen.content[1]!.children as React.ReactNode);
    expect([hasArrow(plain), hasClose(plain)]).toEqual([false, false]);
    expect([hasArrow(full), hasClose(full)]).toEqual([true, true]);
  });
});

describe("with a recording hover card UI SDK", () => {
  type Props = Record<string, unknown>;
  const seen = { root: [] as Props[], content: [] as Props[], trigger: [] as Props[] };
  const render = (element: React.ReactElement) => {
    seen.root.length = seen.content.length = seen.trigger.length = 0;
    renderToString(element);
  };

  beforeAll(() => {
    mock.module("@ui-sdk/react/hover-card", () => ({
      ...realHoverParts,
      HoverCard: (props: Props) => (seen.root.push(props), props.children),
      HoverCardContent: (props: Props) => (seen.content.push(props), null),
      HoverCardTrigger: (props: Props) => (seen.trigger.push(props), null),
    }));
  });
  afterAll(() => {
    mock.module("@ui-sdk/react/hover-card", () => realHoverParts);
  });

  test("the delays, disabled, the controlled state and the callbacks reach UI SDK unchanged", () => {
    const onOpenChange = () => {};
    render(
      <Popover
        trigger="hover"
        delay={300}
        closeDelay={150}
        disabled
        open
        onOpenChange={onOpenChange}
      >
        x
      </Popover>,
    );
    expect(seen.root[0]).toMatchObject({
      delay: 300,
      closeDelay: 150,
      disabled: true,
      open: true,
      onOpenChange,
    });
    expect(seen.root[0]).not.toHaveProperty("trigger");
  });

  test("the press options a card has no use for are not passed on to it", () => {
    render(
      <Popover trigger="hover">
        <PopoverTrigger href="/x">x</PopoverTrigger>
        <PopoverContent initialFocus="a" finalFocus="b" inline className="mine" />
      </Popover>,
    );
    expect(seen.content[0]).not.toHaveProperty("initialFocus");
    expect(seen.content[0]).not.toHaveProperty("finalFocus");
    expect(seen.content[0]).not.toHaveProperty("inline");
    expect(String(seen.content[0]?.className)).toContain("mine");
  });

  test("the placement defaults are the popover's: below, centered, 8px away, 8px from the edges", () => {
    render(
      <Popover trigger="hover">
        <PopoverContent />
      </Popover>,
    );
    expect(seen.content[0]).toMatchObject({
      side: "bottom",
      align: "center",
      sideOffset: 8,
      collisionPadding: 8,
      arrowPadding: 12,
    });
  });

  test("with an arrow the gap is 12px, and the options of the content reach the card unchanged", () => {
    render(
      <Popover trigger="hover">
        <PopoverContent arrow side="inline-end" align="start" alignOffset={4} keepMounted />
      </Popover>,
    );
    expect(seen.content[0]).toMatchObject({
      sideOffset: 12,
      side: "inline-end",
      align: "start",
      alignOffset: 4,
      keepMounted: true,
    });
  });

  test("an anchor of your own is where the card lines up, and without one it is left to the trigger", () => {
    const el = {} as HTMLElement;
    render(
      <Popover trigger="hover">
        <PopoverContent anchor={el} />
      </Popover>,
    );
    expect(seen.content[0]?.anchor).toBe(el);
    render(
      <Popover trigger="hover">
        <PopoverContent />
      </Popover>,
    );
    expect(seen.content[0]?.anchor).toBeUndefined();
  });

  test("a trigger forwards its link props and a payload", () => {
    const payload = { id: 1 };
    render(
      <Popover trigger="hover">
        <PopoverTrigger href="/x" payload={payload} />
      </Popover>,
    );
    expect(seen.trigger[0]).toMatchObject({ href: "/x", payload });
  });
});

describe("shipped source", () => {
  test("starts with the SPDX line and uses client components", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
    expect(source).toContain('"use client";');
  });

  test("uses logical classes only", () => {
    expect(source).not.toMatch(
      /["' `:](?:-?(?:ml|mr|pl|pr)-|left-|right-|text-left|text-right|rounded-[lr]\b|border-[lr]\b)/,
    );
  });

  test("takes no text of its own: the close button's name is a message, in both languages", () => {
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
    expect(en.popoverClose).toBe("Close");
    expect(ar.popoverClose).toBe("إغلاق");
  });

  test("moves with Foundation's popup classes, not a motion library", () => {
    expect(source).toContain("ok-popup");
    expect(source).not.toMatch(/from "motion/);
  });

  test("the warning for a part a card does not have is a message, in both languages", () => {
    expect(en.popoverHoverPreview).toContain("Close");
    expect(ar.popoverHoverPreview.length).toBeGreaterThan(10);
    expect(source).toContain('warnOnce("popoverHoverPreview")');
  });

  test("takes its icon from the OKUI set", () => {
    expect(source).toContain('from "@/lib/okui/icons/');
  });
});
