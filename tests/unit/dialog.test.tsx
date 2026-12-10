// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import * as realAlert from "@ui-sdk/react/alert-dialog";
import * as realSdk from "@ui-sdk/react/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  createAlertDialogController,
  createConfirm,
  createDialogController,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "../../registry/okui/components/dialog";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// The real parts, copied before anything is mocked: the namespace is live.
const realParts = { ...realSdk };
const realAlertParts = { ...realAlert };
const source = readFileSync(join(root, "registry/okui/components/dialog.tsx"), "utf8");
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const tag = (html: string, name: string, slot: string) =>
  new RegExp(`<${name}[^>]*data-slot="${slot}"[^>]*>`).exec(html)?.[0];
const content = (html: string) => tag(html, "div", "dialog-content")!;
const classesOf = (element: string) => attr(element, "class")!.replaceAll("&amp;", "&").split(" ");

const basic = (
  <Dialog defaultOpen>
    <DialogTrigger>Edit</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Make changes here.</DialogDescription>
      </DialogHeader>
      <DialogBody>Body</DialogBody>
      <DialogFooter>
        <DialogClose>Cancel</DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

describe("Dialog on the server (the real UI SDK)", () => {
  test("the trigger is a button that opens a dialog, and the content is that dialog", () => {
    const html = server(basic);
    const trigger = /<button[^>]*data-slot="dialog-trigger"[^>]*>/.exec(html)![0];
    expect(trigger).toContain('aria-haspopup="dialog"');
    expect(attr(trigger, "aria-controls")).toBe(attr(content(html), "id"));
    expect(content(html)).toContain('role="dialog"');
    expect(content(html)).toContain('aria-modal="true"');
  });

  test("the title names the dialog and the description describes it", () => {
    const html = server(basic);
    expect(tag(html, "h2", "dialog-title")).toContain("id=");
    expect(tag(html, "p", "dialog-description")).toContain("id=");
    expect(attr(content(html), "aria-labelledby")).toBe(
      attr(tag(html, "h2", "dialog-title")!, "id"),
    );
  });

  test("closed content is not in the page, and keepMounted leaves it there, hidden", () => {
    const closed = server(
      <Dialog>
        <DialogTrigger>Edit</DialogTrigger>
        <DialogContent>Hi</DialogContent>
      </Dialog>,
    );
    expect(closed).not.toContain('data-slot="dialog-content"');
    const kept = server(
      <Dialog>
        <DialogTrigger>Edit</DialogTrigger>
        <DialogContent keepMounted>Hi</DialogContent>
      </Dialog>,
    );
    expect(content(kept)).toContain('hidden=""');
  });

  test("the panel is a card-like surface: the edge, the popover colors, the surface-lg radius, a shadow", () => {
    const classes = classesOf(content(server(basic)));
    for (const name of [
      "ok-text",
      "border",
      "border-(--ok-edge)",
      "bg-popover",
      "text-popover-foreground",
      "shadow-lg",
      "rounded-(--ok-radius-surface-lg)",
      "p-(--ok-dialog-pad)",
      "gap-4",
    ]) {
      expect(classes).toContain(name);
    }
  });

  test("it is shown as a flex column only while shown: a display of its own would defeat `hidden`", () => {
    const classes = classesOf(content(server(basic)));
    expect(classes).toContain("[&:is(:popover-open,:not([popover],[hidden]))]:flex");
    expect(classes).not.toContain("flex");
  });

  test("a centered dialog has an explicit auto margin and is never taller than the screen", () => {
    const classes = classesOf(content(server(basic)));
    expect(classes).toContain("not-data-[presentation=sheet]:inset-0");
    expect(classes).toContain("not-data-[presentation=sheet]:m-auto");
    expect(classes).toContain("not-data-[presentation=sheet]:h-fit");
    expect(classes).toContain("not-data-[presentation=sheet]:max-h-[calc(100dvh-2rem)]");
    expect(classes).toContain("w-[calc(100vw-2rem)]");
  });

  test("a sheet fills the width, loses its lower corners and its shadow, and shows a handle", () => {
    const classes = classesOf(content(server(basic)));
    for (const name of [
      "data-[presentation=sheet]:w-full",
      "data-[presentation=sheet]:max-w-none",
      "data-[presentation=sheet]:rounded-b-none",
      "data-[presentation=sheet]:shadow-none",
      "data-[presentation=sheet]:max-h-(--available-height)",
      "data-[presentation=sheet]:before:bg-(--ok-edge)",
    ]) {
      expect(classes).toContain(name);
    }
  });

  test("each size sets its own limit, and says it in data-size", () => {
    const sizes = { sm: "max-w-sm", default: "max-w-lg", lg: "max-w-3xl", full: "max-w-none" };
    for (const [size, limit] of Object.entries(sizes)) {
      const html = server(
        <Dialog defaultOpen>
          <DialogContent size={size as keyof typeof sizes}>Hi</DialogContent>
        </Dialog>,
      );
      expect(attr(content(html), "data-size")).toBe(size);
      expect(classesOf(content(html))).toContain(limit);
    }
    const full = classesOf(
      content(
        server(
          <Dialog defaultOpen>
            <DialogContent size="full">Hi</DialogContent>
          </Dialog>,
        ),
      ),
    );
    expect(full).toContain("not-data-[presentation=sheet]:h-[calc(100dvh-2rem)]");
  });

  test("a className after the defaults replaces a conflicting default", () => {
    const html = server(
      <Dialog defaultOpen>
        <DialogContent className="gap-2 p-2">Hi</DialogContent>
      </Dialog>,
    );
    const classes = classesOf(content(html));
    expect(classes).toContain("gap-2");
    expect(classes).not.toContain("gap-4");
    expect(classes).toContain("p-2");
    expect(classes).not.toContain("p-(--ok-dialog-pad)");
  });

  test("a modal dialog dims the page; one that leaves the page usable has no dim", () => {
    const dim = (modal?: boolean | "trap-focus", overlay?: boolean) =>
      server(
        <Dialog defaultOpen modal={modal}>
          <DialogContent overlay={overlay}>Hi</DialogContent>
        </Dialog>,
      ).includes('data-slot="dialog-backdrop"');
    expect(dim()).toBe(true);
    expect(dim(true)).toBe(true);
    expect(dim("trap-focus")).toBe(false);
    expect(dim(false)).toBe(false);
    expect(dim(false, true)).toBe(true);
    expect(dim(true, false)).toBe(false);
  });

  test("the dim is the color every theme dims with and fades with the same tokens as the panel", () => {
    const html = server(basic);
    const backdrop = classesOf(tag(html, "div", "dialog-backdrop")!);
    expect(backdrop).toContain("bg-black/50");
    expect(backdrop).toContain("fixed");
    expect(backdrop).toContain("inset-0");
    expect(backdrop).toContain("duration-(--ok-popup-fade)");
    expect(backdrop).toContain("motion-safe:duration-(--ok-dur-modal)");
    expect(backdrop).toContain("data-starting-style:opacity-0");
    expect(backdrop).toContain("data-ending-style:opacity-0");
  });

  test("the motion is a fade under reduced motion, and a fade, a scale and a rise otherwise", () => {
    const joined = classesOf(content(server(basic))).join(" ");
    expect(joined).toContain("duration-(--ok-popup-fade)");
    expect(joined).toContain(
      "motion-safe:[&:not([data-presentation=sheet])]:duration-(--ok-dur-modal)",
    );
    expect(joined).toContain("scale-95");
    expect(joined).toContain("translate-y-2");
    // The scale and the rise are only inside motion-safe, and a sheet has none of it.
    for (const name of classesOf(content(server(basic)))) {
      if (/scale-|translate-y/.test(name)) expect(name.startsWith("motion-safe:")).toBe(true);
      if (/ease-|duration-|transition-/.test(name)) {
        expect(name).toContain("[&:not([data-presentation=sheet])");
      }
    }
  });

  test("showClose adds a close button named in the language of the page, and leaves room for it", () => {
    const element = (
      <Dialog defaultOpen>
        <DialogContent showClose>
          <DialogTitle>t</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    const html = server(element);
    expect(html).toContain(`aria-label="${en.dialogClose}"`);
    expect(classesOf(content(html))).toContain("[--ok-dialog-title-end:2rem]");
    const arabic = server(<MessagesProvider lang="ar">{element}</MessagesProvider>);
    expect(arabic).toContain(`aria-label="${ar.dialogClose}"`);
    expect(arabic).not.toContain(`aria-label="${en.dialogClose}"`);
    expect(server(basic)).not.toContain(`aria-label="${en.dialogClose}"`);
  });

  test("the close button sits at the end of the corner, so it moves with the page direction", () => {
    const html = server(
      <Dialog defaultOpen>
        <DialogContent showClose>Hi</DialogContent>
      </Dialog>,
    );
    const button = /<button[^>]*aria-label="Close"[^>]*>/.exec(html)![0];
    expect(classesOf(button)).toEqual(expect.arrayContaining(["end-3", "top-3", "absolute"]));
  });

  test("the title leaves room for the close button on the end side only", () => {
    const title = classesOf(tag(server(basic), "h2", "dialog-title")!);
    expect(title).toContain("pe-(--ok-dialog-title-end,0)");
  });

  test("header, body and footer: a column, a scroller that runs to the edges, a row at the end", () => {
    const html = server(basic);
    expect(classesOf(tag(html, "div", "dialog-header")!)).toEqual(
      expect.arrayContaining(["flex", "flex-col", "gap-1.5", "text-start"]),
    );
    const body = classesOf(tag(html, "div", "dialog-body")!);
    expect(body).toEqual(
      expect.arrayContaining([
        "-mx-(--ok-dialog-pad)",
        "px-(--ok-dialog-pad)",
        "min-h-0",
        "flex-1",
        "overflow-y-auto",
      ]),
    );
    expect(classesOf(tag(html, "div", "dialog-footer")!)).toEqual(
      expect.arrayContaining(["flex", "justify-end", "gap-2", "max-sm:flex-col-reverse"]),
    );
  });

  test("the shortcut sits in the trigger with the keys of the platform, left to right and hidden", () => {
    const html = server(
      <Dialog>
        <DialogTrigger shortcut="mod+j">
          New
          <DialogShortcut />
        </DialogTrigger>
        <DialogContent>Hi</DialogContent>
      </Dialog>,
    );
    expect(/<button[^>]*>/.exec(html)![0]).toContain('aria-keyshortcuts="Control+J"');
    const keys = tag(html, "span", "dialog-shortcut")!;
    expect(attr(keys, "dir")).toBe("ltr");
    expect(attr(keys, "aria-hidden")).toBe("true");
    expect(classesOf(keys)).toContain("ms-2");
  });

  test("a trigger outside the dialog connects through a controller, and the controller is exported", () => {
    expect(createDialogController).toBe(realParts.createDialogController);
    const controller = createDialogController<{ id: number }>();
    const html = server(
      <>
        <DialogTrigger controller={controller} payload={{ id: 1 }}>
          Edit
        </DialogTrigger>
        <Dialog controller={controller}>
          <DialogContent<{ id: number }>>
            {(state) => <p>{state.payload?.id ?? "none"}</p>}
          </DialogContent>
        </Dialog>
      </>,
    );
    expect(html).toContain("<button");
    expect(html).toContain("Edit");
  });
});

describe("AlertDialog on the server (the real UI SDK)", () => {
  const alert = (action: React.ReactNode) => (
    <AlertDialog defaultOpen>
      <AlertDialogTrigger>Delete</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this?</AlertDialogTitle>
          <AlertDialogDescription>It cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          {action}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  test("it has the alertdialog role and is modal, with a dim", () => {
    const html = server(alert(<AlertDialogAction>Delete</AlertDialogAction>));
    const panel = /<div[^>]*role="alertdialog"[^>]*>/.exec(html)![0];
    expect(panel).toContain('aria-modal="true"');
    expect(html).toContain("bg-black/50");
  });

  test("it is a small panel by default and takes every other size", () => {
    const html = server(alert(<AlertDialogAction>Delete</AlertDialogAction>));
    const panel = /<div[^>]*role="alertdialog"[^>]*>/.exec(html)![0];
    expect(attr(panel, "data-size")).toBe("sm");
    expect(classesOf(panel)).toContain("max-w-sm");
    expect(
      server(
        <AlertDialog defaultOpen>
          <AlertDialogContent size="lg">Hi</AlertDialogContent>
        </AlertDialog>,
      ),
    ).toContain("max-w-3xl");
  });

  test("a destructive action is a destructive Button that asks a person first", () => {
    const html = server(alert(<AlertDialogAction destructive>Delete</AlertDialogAction>));
    const button = /<button[^>]*><span[^>]*>Delete<\/span><\/button>/.exec(html)![0];
    expect(attr(button, "data-variant")).toBe("destructive");
    expect(attr(button, "data-agent-confirm")).toBe(en.confirmByPerson);
    expect(
      attr(
        /<button[^>]*data-variant="destructive"[^>]*>/.exec(
          server(
            <MessagesProvider lang="ar">
              {alert(<AlertDialogAction destructive>حذف</AlertDialogAction>)}
            </MessagesProvider>,
          ),
        )![0],
        "data-agent-confirm",
      ),
    ).toBe(ar.confirmByPerson);
  });

  test("an action that is not destructive carries no confirmation request", () => {
    const html = server(alert(<AlertDialogAction>Archive</AlertDialogAction>));
    const button = /<button[^>]*><span[^>]*>Archive<\/span><\/button>/.exec(html)![0];
    expect(attr(button, "data-variant")).toBe("default");
    expect(button).not.toContain("data-agent-confirm");
  });

  test("the cancel is an outline Button, so the safe answer is the quiet one", () => {
    const html = server(alert(<AlertDialogAction>Delete</AlertDialogAction>));
    const button = /<button[^>]*><span[^>]*>Cancel<\/span><\/button>/.exec(html)![0];
    expect(attr(button, "data-variant")).toBe("outline");
  });

  test("an alert dialog has no corner button and shares the header and the footer", () => {
    const html = server(alert(<AlertDialogAction>Delete</AlertDialogAction>));
    expect(html).not.toContain(`aria-label="${en.dialogClose}"`);
    expect(html).toContain('data-slot="dialog-header"');
    expect(html).toContain('data-slot="dialog-footer"');
  });

  test("the controller and confirm helpers are the UI SDK's", () => {
    expect(createAlertDialogController).toBe(realAlertParts.createAlertDialogController);
    expect(createConfirm).toBe(realAlertParts.createConfirm);
    expect(AlertDialogClose).toBeDefined();
  });
});

// A recording stand-in for the UI SDK roots, to read the props OKUI gives them. The real parts are
// put back after, so no other file sees it.
describe("with a recording UI SDK", () => {
  type Props = Record<string, unknown>;
  const seen = { dialog: [] as Props[], alert: [] as Props[] };
  const render = (element: React.ReactElement) => {
    seen.dialog.length = seen.alert.length = 0;
    renderToString(element);
  };

  beforeAll(() => {
    mock.module("@ui-sdk/react/dialog", () => ({
      ...realParts,
      Dialog: (props: Props) => (seen.dialog.push(props), null),
    }));
    mock.module("@ui-sdk/react/alert-dialog", () => ({
      ...realAlertParts,
      AlertDialog: (props: Props) => (seen.alert.push(props), null),
    }));
  });
  afterAll(() => {
    mock.module("@ui-sdk/react/dialog", () => realParts);
    mock.module("@ui-sdk/react/alert-dialog", () => realAlertParts);
  });

  test("every option of the root reaches UI SDK unchanged", () => {
    const onOpenChange = () => {};
    render(
      <Dialog
        modal="trap-focus"
        closeOnOutsidePress={false}
        presentation="auto"
        dismissible={false}
        defaultOpen
        onOpenChange={onOpenChange}
      >
        x
      </Dialog>,
    );
    expect(seen.dialog[0]).toMatchObject({
      modal: "trap-focus",
      closeOnOutsidePress: false,
      presentation: "auto",
      dismissible: false,
      defaultOpen: true,
      onOpenChange,
    });
  });

  test("it is modal unless it says otherwise, which is UI SDK's own default made explicit", () => {
    render(<Dialog>x</Dialog>);
    expect(seen.dialog[0]?.modal).toBe(true);
    render(<Dialog modal={false}>x</Dialog>);
    expect(seen.dialog[0]?.modal).toBe(false);
  });

  test("what a screen reader hears while an action runs is in the language of the page", () => {
    render(<Dialog>x</Dialog>);
    expect(seen.dialog[0]?.pendingAnnouncement).toBe(en.loading);
    render(<MessagesProvider lang="ar">{<Dialog>x</Dialog>}</MessagesProvider>);
    expect(seen.dialog[0]?.pendingAnnouncement).toBe(ar.loading);
    render(<Dialog pendingAnnouncement="Saving">x</Dialog>);
    expect(seen.dialog[0]?.pendingAnnouncement).toBe("Saving");
    render(<Dialog pendingAnnouncement="">x</Dialog>);
    expect(seen.dialog[0]?.pendingAnnouncement).toBe("");
  });

  test("the alert dialog says it too, and passes its options on", () => {
    const onDismissAttempt = () => {};
    render(
      <AlertDialog onDismissAttempt={onDismissAttempt} dismissible={false}>
        x
      </AlertDialog>,
    );
    expect(seen.alert[0]).toMatchObject({
      pendingAnnouncement: en.loading,
      onDismissAttempt,
      dismissible: false,
    });
    // An alert dialog is never given a `modal`: UI SDK makes it modal itself.
    expect(seen.alert[0]).not.toHaveProperty("modal");
  });
});

describe("the source of the dialog", () => {
  test("it starts with the license and ships no inline English and no fixed radius", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(source).not.toMatch(/rounded-\[|rounded-(sm|md|lg|xl|2xl|3xl|full)\b/);
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
  });

  test("it uses logical properties only", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
  });

  test("no class is built from a template string, so Tailwind sees every one", () => {
    expect(source).not.toMatch(/className=\{`/);
    expect(source).not.toMatch(/cn\([^)]*`/);
  });

  test("the close button's name and the loading text are messages", () => {
    expect(en.dialogClose).toBe("Close");
    expect(ar.dialogClose).toBe("إغلاق");
    expect(source).toContain("messages.dialogClose");
    expect(source).toContain("messages.loading");
  });
});
