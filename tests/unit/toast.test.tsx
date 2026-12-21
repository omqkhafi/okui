// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import * as realSdk from "@ui-sdk/react/toast";
import {
  createToaster,
  Toast,
  ToastAction,
  ToastClose,
  Toaster,
  ToastRegion,
  useToaster,
  type ToastPosition,
} from "../../registry/okui/components/toast";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// The real parts, copied before anything is mocked: the namespace is live.
const realParts = { ...realSdk };
const source = readFileSync(join(root, "registry/okui/components/toast.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const region = (html: string) => /<section[^>]*data-slot="toast-region"[^>]*>/.exec(html)![0];
const classesOf = (tag: string) => attr(tag, "class")!.replaceAll("&amp;", "&").split(" ");

describe("ToastRegion on the server (the real UI SDK)", () => {
  test("is a section in the top layer's place, with no landmark and no toast while it is empty", () => {
    const html = server(<Toaster toaster={createToaster()} />);
    expect(region(html)).toContain('data-slot="toast-region"');
    expect(region(html)).not.toContain("aria-label");
    expect(html).not.toContain('data-slot="toast"');
  });

  test("sits at the bottom end by default", () => {
    const tag = region(server(<Toaster toaster={createToaster()} />));
    expect(attr(tag, "data-side")).toBe("bottom");
    expect(attr(tag, "data-align")).toBe("end");
  });

  test("the six positions are an edge and a place along it", () => {
    const expected: Record<ToastPosition, [string, string]> = {
      "top-start": ["top", "start"],
      "top-center": ["top", "center"],
      "top-end": ["top", "end"],
      "bottom-start": ["bottom", "start"],
      "bottom-center": ["bottom", "center"],
      "bottom-end": ["bottom", "end"],
    };
    for (const [position, [side, align]] of Object.entries(expected)) {
      const tag = region(
        server(<Toaster toaster={createToaster()} position={position as ToastPosition} />),
      );
      expect([attr(tag, "data-side"), attr(tag, "data-align")]).toEqual([side, align]);
    }
  });

  test("`side` and `align` win over `position`, one by one", () => {
    const tag = region(
      server(<Toaster toaster={createToaster()} position="top-start" side="bottom" />),
    );
    expect([attr(tag, "data-side"), attr(tag, "data-align")]).toEqual(["bottom", "start"]);
    const other = region(
      server(<Toaster toaster={createToaster()} position="top-start" align="center" />),
    );
    expect([attr(other, "data-side"), attr(other, "data-align")]).toEqual(["top", "center"]);
  });

  test("the variant is on the region for the toasts to read", () => {
    expect(attr(region(server(<Toaster toaster={createToaster()} />)), "data-variant")).toBe(
      "default",
    );
    expect(
      attr(region(server(<Toaster toaster={createToaster()} variant="tinted" />)), "data-variant"),
    ).toBe("tinted");
  });

  test("the box is reset from a popover's, one toast wide, with the logical start and end", () => {
    const classes = classesOf(region(server(<Toaster toaster={createToaster()} />)));
    for (const name of [
      "fixed",
      "inset-auto",
      "m-0",
      "border-0",
      "bg-transparent",
      "p-0",
      "overflow-visible",
      "w-(--ok-toast-width)",
      "h-(--toast-front-height)",
      "data-[align=start]:start-(--ok-space-inset-md)",
      "data-[align=end]:end-(--ok-space-inset-md)",
      "data-[align=center]:inset-x-0",
      "data-[align=center]:mx-auto",
      // UI SDK centers with left: 50% and translate: -50%; the auto margins do it, so the translate goes.
      "data-[align=center]:translate-none",
    ]) {
      expect(classes).toContain(name);
    }
  });

  test("an open stack is as tall as all its toasts and the gaps, and keeps clear of the keyboard", () => {
    const classes = classesOf(region(server(<Toaster toaster={createToaster()} />)));
    expect(classes).toContain(
      "data-expanded:h-[calc(var(--toast-stack-height)_+_(var(--toast-count)_-_1)_*_var(--ok-toast-peek))]",
    );
    expect(classes).toContain(
      "data-[side=bottom]:bottom-[calc(max(var(--ok-space-inset-md),env(safe-area-inset-bottom))_+_var(--keyboard-inset,0px))]",
    );
  });

  test("a className after the defaults replaces a conflicting default", () => {
    const classes = classesOf(
      region(server(<Toaster toaster={createToaster()} className="w-80 z-10" />)),
    );
    expect(classes).toContain("w-80");
    expect(classes).not.toContain("w-(--ok-toast-width)");
    expect(classes).not.toContain("z-(--ok-z-toast)");
  });

  test("a toaster of its own keeps its toasts out of the shared one", () => {
    const own = createToaster();
    const id = own("Saved");
    expect(typeof id).toBe("string");
    expect(own.dismiss(id)).toBeUndefined();
  });

  test("useToaster gives a toaster that can add, update and dismiss", () => {
    let seen: ReturnType<typeof useToaster> | undefined;
    function Probe() {
      seen = useToaster({ duration: 1000 });
      return null;
    }
    server(<Probe />);
    expect(seen).toBeInstanceOf(Function);
    expect(seen!.success).toBeInstanceOf(Function);
    expect(seen!.promise).toBeInstanceOf(Function);
    expect(seen!.update).toBeInstanceOf(Function);
    expect(seen!.dismiss).toBeInstanceOf(Function);
  });
});

// A recording stand-in for UI SDK's region and parts, to read the props OKUI gives them and to
// render the toasts a region would. The real parts are put back after, so no other file sees it.
describe("with a recording UI SDK", () => {
  type Props = Record<string, unknown>;
  type Data = Record<string, unknown> & { id: string; type: string };
  const seen = {
    region: [] as Props[],
    toast: [] as Props[],
    action: [] as Props[],
    close: [] as Props[],
  };
  let queue: Data[] = [];
  const Current = React.createContext<Data>({ id: "", type: "default" });
  const useCurrent = () => React.useContext(Current);

  beforeAll(() => {
    mock.module("@ui-sdk/react/toast", () => ({
      ...realParts,
      ToastRegion: ({
        children,
        ...props
      }: Props & { children?: (data: Data, item: unknown) => React.ReactNode }) => {
        seen.region.push(props);
        return (
          <section data-slot="toast-region">
            {queue.map((data) => (
              <Current.Provider key={data.id} value={data}>
                {children?.(data, { toast: data })}
              </Current.Provider>
            ))}
          </section>
        );
      },
      Toast: ({ children, ...props }: Props & { children?: React.ReactNode }) => {
        const current = useCurrent();
        seen.toast.push(props);
        return (
          <li data-slot="toast" data-type={current.type} className={props.className as string}>
            {children}
          </li>
        );
      },
      ToastTitle: ({ children }: { children?: React.ReactNode }) => {
        const current = useCurrent();
        return (children ?? current.title) == null ? null : (
          <div data-slot="toast-title">{children ?? (current.title as React.ReactNode)}</div>
        );
      },
      ToastDescription: ({ children }: { children?: React.ReactNode }) => {
        const current = useCurrent();
        return (children ?? current.description) == null ? null : (
          <div data-slot="toast-description">
            {children ?? (current.description as React.ReactNode)}
          </div>
        );
      },
      ToastAction: ({
        children,
        ...props
      }: Props & { children?: React.ReactNode | ((state: object) => React.ReactNode) }) => {
        seen.action.push(props);
        return (
          <button
            data-slot="toast-action"
            data-agent-confirm={props["data-agent-confirm"] as string | undefined}
            className={props.className as string}
          >
            {typeof children === "function" ? children({ pending: false }) : children}
          </button>
        );
      },
      ToastClose: ({ children, ...props }: Props & { children?: React.ReactNode }) => {
        seen.close.push(props);
        return (
          <button
            data-slot="toast-close"
            aria-label={props["aria-label"] as string | undefined}
            className={props.className as string}
          >
            {children}
          </button>
        );
      },
    }));
  });
  afterAll(() => {
    mock.module("@ui-sdk/react/toast", () => realParts);
  });

  const render = (element: React.ReactElement, data: Data[] = []) => {
    for (const key of Object.keys(seen) as (keyof typeof seen)[]) seen[key].length = 0;
    queue = data;
    return server(element);
  };
  const toastsOf = (...types: string[]) =>
    types.map((type, i) => ({ id: `t${i}`, type, title: `Title ${i}`, duration: 5000 }));

  test("every option of the region reaches UI SDK unchanged", () => {
    const toaster = createToaster();
    render(
      <Toaster
        toaster={toaster}
        maxVisible={5}
        expanded
        shortcut="alt+t"
        pendingAnnouncement="Working"
        container={null}
      />,
    );
    expect(seen.region[0]).toMatchObject({
      toaster,
      maxVisible: 5,
      expanded: true,
      shortcut: "alt+t",
      pendingAnnouncement: "Working",
      container: null,
    });
  });

  test("the region is named, and its pending announcement said, in the language of the page", () => {
    render(<ToastRegion />);
    expect(seen.region[0]).toMatchObject({
      "aria-label": en.toastRegion,
      pendingAnnouncement: en.toastPending,
    });
    render(
      <MessagesProvider lang="ar">
        <ToastRegion />
      </MessagesProvider>,
    );
    expect(seen.region[0]).toMatchObject({
      "aria-label": ar.toastRegion,
      pendingAnnouncement: ar.toastPending,
    });
    expect(ar.toastRegion).toMatch(/[؀-ۿ]/);
    expect(ar.toastClose).toMatch(/[؀-ۿ]/);
    expect(ar.toastPending).toMatch(/[؀-ۿ]/);
  });

  test("a name of your own wins, and so does an empty announcement", () => {
    render(<ToastRegion aria-label="Alerts" pendingAnnouncement="" />);
    expect(seen.region[0]).toMatchObject({ "aria-label": "Alerts", pendingAnnouncement: "" });
  });

  test("each type has its icon, hidden from assistive technology and in the type's color", () => {
    const html = render(<Toaster />, toastsOf("success", "info", "warning", "error"));
    const icons = [...html.matchAll(/<span[^>]*data-slot="toast-icon"[^>]*>/g)].map((m) => m[0]);
    expect(icons).toHaveLength(4);
    // The ink of each is the status recipe's (lib/tone.ts), by type.
    const inks = ["text-success", "text-info", "text-warning", "text-danger"];
    icons.forEach((icon, at) => {
      expect(icon).toContain('aria-hidden="true"');
      expect(classesOf(icon)).toContain(inks[at]!);
    });
    expect(html.match(/<svg/g)).toHaveLength(4);
  });

  test("a loading toast shows the library's spinner and a default toast shows nothing", () => {
    const loading = render(<Toaster />, toastsOf("loading"));
    expect(loading).toContain("ok-spinner");
    expect(loading).not.toContain("<svg");
    const plain = render(<Toaster />, toastsOf("default"));
    expect(plain).not.toContain('data-slot="toast-icon"');
  });

  test("icons of your own replace a type's, the default type's included", () => {
    const html = render(
      <Toaster
        icons={{ default: <b data-mine="default" />, success: <b data-mine="success" /> }}
      />,
      toastsOf("default", "success", "error"),
    );
    expect(html).toContain('data-mine="default"');
    expect(html).toContain('data-mine="success"');
    expect(html.match(/data-slot="toast-icon"/g)).toHaveLength(3);
  });

  test("the title and the description are the toast's, and an empty one leaves nothing behind", () => {
    const html = render(<Toaster />, [
      { id: "a", type: "default", title: "Saved", description: "Your changes are in." },
      { id: "b", type: "default", title: "Sent" },
    ]);
    expect(html).toContain(">Saved<");
    expect(html).toContain(">Your changes are in.<");
    expect(html.match(/data-slot="toast-description"/g)).toHaveLength(1);
  });

  test("the action is a Button, and the cancel a quiet one that runs the toast's onCancel", () => {
    const onCancel = () => {};
    render(<Toaster />, [
      {
        id: "a",
        type: "default",
        title: "Archived",
        action: { label: "Undo" },
        cancel: { label: "Dismiss", onCancel },
      },
    ]);
    const action = classesOf(`<x class="${seen.action[0]!.className as string}">`);
    expect(action).toContain("group/button");
    expect(action).toContain("bg-primary");
    expect(seen.close[0]).toMatchObject({ action: onCancel });
  });

  test("an action marked destructive is a destructive Button and carries data-agent-confirm", () => {
    const plain = render(<Toaster />, [
      { id: "a", type: "default", title: "x", action: { label: "Undo" } },
    ]);
    expect(plain).not.toContain("data-agent-confirm");
    const html = render(<Toaster />, [
      {
        id: "a",
        type: "warning",
        title: "Delete 3 files?",
        action: { label: "Delete" },
        data: { destructive: true },
      },
    ]);
    expect(html).toContain(`data-agent-confirm="${en.confirmByPerson}"`);
    expect(seen.action[0]!.className as string).toContain("text-destructive");
    expect(seen.action[0]!.className as string).not.toContain("bg-primary");
  });

  test("the pending state of the action is a spinner before its label", () => {
    const html = render(<Toaster />, [
      { id: "a", type: "default", title: "x", action: { label: "Undo" } },
    ]);
    // The recording action renders its children with `pending: false`, so only the label is there.
    expect(html).toContain(">Undo<");
    expect(source).toContain("state.pending");
    expect(source).toContain('<span className="ok-spinner" aria-hidden="true" />');
  });

  test("a close button is off by default and never on a toast that cannot be dismissed", () => {
    const data: Data[] = [
      { id: "a", type: "default", title: "a" },
      { id: "b", type: "default", title: "b", dismissible: false },
    ];
    expect(render(<Toaster />, data)).not.toContain('data-slot="toast-close"');
    const html = render(<Toaster closeButton />, data);
    expect(html.match(/data-slot="toast-close"/g)).toHaveLength(1);
    expect(html).toContain(`aria-label="${en.toastClose}"`);
  });

  test("the close button is named in the language of the page", () => {
    const html = render(
      <MessagesProvider lang="ar">
        <Toaster closeButton />
      </MessagesProvider>,
      toastsOf("default"),
    );
    expect(html).toContain(`aria-label="${ar.toastClose}"`);
  });

  test("a close with children is a text button with no name of its own", () => {
    render(<ToastClose>Dismiss</ToastClose>);
    expect(seen.close[0]!["aria-label"]).toBeUndefined();
  });

  test("a ToastAction is destructive only when asked, and says so for agents", () => {
    const plain = render(<ToastAction />);
    expect(plain).not.toContain("data-agent-confirm");
    const destructive = render(<ToastAction variant="destructive" />);
    expect(destructive).toContain(`data-agent-confirm="${en.confirmByPerson}"`);
  });

  test("a toast is inert while it leaves, and while it is behind the newest in a closed stack", () => {
    render(<Toast />);
    const draw = seen.toast[0]!.render as (
      element: Record<string, unknown>,
      state: { leaving: boolean; expanded: boolean; index: number },
    ) => React.ReactElement<{ inert?: boolean }>;
    const inert = (state: { leaving: boolean; expanded: boolean; index: number }) =>
      draw({}, state).props.inert;
    expect(inert({ leaving: false, expanded: false, index: 0 })).toBeUndefined();
    expect(inert({ leaving: false, expanded: false, index: 1 })).toBe(true);
    expect(inert({ leaving: false, expanded: true, index: 1 })).toBeUndefined();
    expect(inert({ leaving: true, expanded: true, index: 0 })).toBe(true);
  });

  test("a render of your own replaces the default one", () => {
    const own = () => <li />;
    render(<Toast render={own} />);
    expect(seen.toast[0]!.render).toBe(own);
  });

  test("a children function of your own replaces the library's layout", () => {
    const html = render(
      <Toaster>{(data) => <Toast>{`mine:${String(data.title)}`}</Toast>}</Toaster>,
      toastsOf("success"),
    );
    expect(html).toContain("mine:Title 0");
    expect(html).not.toContain('data-slot="toast-icon"');
  });
});

describe("the toast's look", () => {
  const classes = (name: string) => {
    const match = new RegExp(`const ${name} = \\[([\\s\\S]*?)\\]\\.join`).exec(source)!;
    return [...match[1]!.matchAll(/"([^"]*)"/g)].flatMap((m) => m[1]!.split(" "));
  };

  test("the surface is the overlay level: the float surface, exactly shadow-lg and the contrast edge", () => {
    const toast = classes("TOAST");
    for (const name of [
      "rounded-(--ok-radius-surface)",
      "shadow-lg",
      "bg-(--ok-surface-float)",
      "ok-edge-contrast",
      "text-popover-foreground",
      "ok-text",
      "ok-focus-ring",
    ]) {
      expect(toast).toContain(name);
    }
    // One shadow, no always-on edge, and no other fill of its own: the dark fill and the high
    // contrast edge come from the surface token and from ok-edge-contrast.
    expect(toast.filter((name) => name.includes("shadow"))).toEqual(["shadow-lg"]);
    expect(toast).not.toContain("border");
    expect(toast.some((name) => name.includes("color-mix") || name.startsWith("dark:"))).toBe(
      false,
    );
  });

  test("a toast is on the toast layer, less its place in the stack, and never on a number", () => {
    expect(classes("TOAST")).toContain("z-[calc(var(--ok-z-toast)_-_var(--toast-index,0))]");
    expect(classes("REGION")).toContain("z-(--ok-z-toast)");
    expect(source).not.toMatch(/\bz-(\d+|\[\d+)/);
  });

  test("its padding, gap, icon and peek are tokens of the system, declared once", () => {
    const toast = classes("TOAST");
    for (const name of [
      "p-(--ok-toast-pad)",
      "gap-(--ok-toast-gap)",
      "[--ok-toast-pad:var(--ok-space-inset-sm)]",
      "[--ok-toast-gap:var(--ok-space-stack-md)]",
      "[--ok-toast-icon:var(--ok-control-2xl-icon)]",
      "[--ok-radius-outer:var(--ok-radius-surface)]",
      "[--ok-inset:var(--ok-toast-pad)]",
    ]) {
      expect(toast).toContain(name);
    }
    expect(classes("REGION")).toContain("[--ok-toast-peek:var(--ok-space-stack-md)]");
    for (const name of ["pad", "gap", "icon", "peek"]) {
      expect(source.match(new RegExp(`\\[--ok-toast-${name}:`, "g"))).toHaveLength(1);
    }
  });

  test("the text is the sm step of the type scale, with the Arabic line height, set once on the toast", () => {
    expect(classes("TOAST")).toContain("ok-step-sm");
    expect(classes("TOAST")).toContain("ok-text");
    // The parts inherit the step, so none of them sets a size or a line height of its own.
    expect(source).not.toMatch(/\btext-(xs|sm|base|lg)\b/);
    expect(source).not.toMatch(/\bleading-/);
  });

  test("the buttons are on the control ladder: sm for an action, and a ghost icon for the close", () => {
    expect(source).toContain('size = "sm"');
    expect(source).toContain('buttonVariants({ variant: "ghost", size: bare ? "icon-sm" : "sm" })');
    expect(source).not.toContain("icon-xs");
  });

  test("the radius is never a fixed one", () => {
    expect(source).not.toMatch(/rounded-(none|sm|md|lg|xl|2xl|3xl|full)\b/);
    expect(source).not.toMatch(/rounded-\[/);
    expect(source).not.toMatch(/border-radius/);
  });

  test("the type colors come from the status recipe, not from colors of the toast's own", () => {
    expect(source).toContain('from "@/lib/okui/tone"');
    expect(source).toContain("TONE[TONES[");
    expect(source).not.toContain("--ok-toast-tone");
    expect(source).not.toMatch(/#[0-9a-f]{3,8}\b|oklch\(|rgb\(|hsl\(|color-mix/i);
  });

  test("a tinted region lays the wash step of the recipe, and a toast behind steps back by a fill", () => {
    const toast = classes("TOAST");
    expect(toast).toContain("group-data-[variant=tinted]/toast-region:before:bg-(--ok-fill-1)");
    expect(toast).toContain("not-data-front:not-data-expanded:after:bg-(--ok-fill-2)");
  });

  test("the stack is laid out from the SDK's variables and grows from the edge the region is on", () => {
    const toast = classes("TOAST");
    for (const name of [
      "h-(--toast-height)",
      "not-data-front:not-data-expanded:h-(--toast-front-height)",
      "group-data-[side=bottom]/toast-region:bottom-0",
      "group-data-[side=top]/toast-region:top-0",
      "group-data-[side=bottom]/toast-region:origin-bottom",
      "group-data-[side=top]/toast-region:origin-top",
      "[scale:calc(1_-_var(--toast-index,0)_*_0.05)]",
    ]) {
      expect(toast).toContain(name);
    }
    expect(source).toContain("var(--toast-swipe-x,0px)");
    expect(source).toContain("var(--toast-swipe-y,0px)");
    expect(source).toContain("var(--toast-offset,0px)");
  });

  test("it enters from the edge and leaves along the swipe, and a swiped toast does not jump while dragged", () => {
    const toast = classes("TOAST");
    for (const name of [
      "data-starting-style:opacity-0",
      "data-starting-style:transition-none",
      "data-ending-style:opacity-0",
      "data-swiping:transition-none",
      "motion-safe:data-[swipe-direction=left]:[--ok-toast-out-x:calc(var(--ok-toast-swipe)_*_-1)]",
      "motion-safe:data-[swipe-direction=right]:[--ok-toast-out-x:var(--ok-toast-swipe)]",
      "motion-safe:data-[swipe-direction=up]:[--ok-toast-out-y:calc(var(--ok-toast-swipe)_*_-1)]",
      "motion-safe:data-[swipe-direction=down]:[--ok-toast-out-y:var(--ok-toast-swipe)]",
    ]) {
      expect(toast).toContain(name);
    }
  });

  test("under reduced motion only the opacity changes, over the popup fade, and nothing slides", () => {
    const toast = classes("TOAST");
    expect(toast).toContain("motion-reduce:transition-[opacity]");
    expect(toast).toContain("motion-reduce:duration-(--ok-popup-fade)");
    // Every slide is behind motion-safe.
    for (const name of toast.filter(
      (token) => /\[--ok-toast-out-[xy]:/.test(token) || /starting-style:\[--y/.test(token),
    )) {
      expect(name.startsWith("motion-safe:")).toBe(true);
    }
  });

  test("it uses Foundation's durations and easing, and no motion library", () => {
    expect(source).toContain("duration-(--ok-dur-modal)");
    expect(source).toContain("ease-(--ok-ease-out)");
    expect(source).not.toContain("motion/react");
  });

  test("no physical class and no hard-coded left or right", () => {
    expect(source).not.toMatch(/\b(?:ml|mr|pl|pr|left|right)-/);
    expect(source).not.toMatch(/text-(?:left|right)/);
  });

  test("icons are OKUI icons and the buttons are Buttons", () => {
    expect(source).toContain('from "@/lib/okui/icons/');
    expect(source).not.toContain("lucide");
    expect(source).toContain("buttonVariants(");
  });
});

describe("messages", () => {
  test("every toast message is in both languages, and the region has a name", () => {
    for (const messages of [en, ar]) {
      expect(messages.toastRegion).not.toBe("");
      expect(messages.toastClose).not.toBe("");
      expect(messages.toastPending).not.toBe("");
    }
    expect(en.toastRegion).not.toBe(ar.toastRegion);
  });
});
