// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
  resizableStorageKey,
} from "../../registry/okui/components/resizable";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/resizable.tsx", "utf8");
const handles = (html: string) => [
  ...html.matchAll(/<div[^>]*data-slot="resizable-handle"[^>]*>/g),
];

const basic = (props: React.ComponentProps<typeof Resizable> = {}) => (
  <Resizable {...props}>
    <ResizablePanel id="files" defaultSize={30} minSize={20}>
      Files
    </ResizablePanel>
    <ResizableHandle aria-label="Resize files" />
    <ResizablePanel id="editor">Editor</ResizablePanel>
  </Resizable>
);
const html = (element: React.ReactElement) => renderToStaticMarkup(element);

describe("Resizable on the server (the real UI SDK)", () => {
  test("the group lays its panels out as a row, and takes the size of what holds it", () => {
    const out = html(basic());
    expect(out).toContain('data-slot="resizable"');
    expect(out).toContain('data-orientation="horizontal"');
    expect(out).toContain("flex-direction:row");
    expect(out).toContain("size-full");
  });

  test("orientation vertical stacks the panels and tells every part", () => {
    const out = html(basic({ orientation: "vertical" }));
    expect(out).toContain("flex-direction:column");
    expect(out.match(/data-orientation="vertical"/g)?.length).toBe(4);
    expect(out).not.toContain('data-orientation="horizontal"');
  });

  test("a panel starts at its default size, and the one without takes the rest", () => {
    const out = html(basic());
    expect(out).toContain("flex:0 1 var(--resizable-panel-size, 30%)");
    expect(out).toContain("flex:1 1 var(--resizable-panel-size, 0px)");
    expect(out).toContain('id="files"');
    expect(out).toContain('id="editor"');
  });

  test("a size in pixels is a size too", () => {
    const out = html(
      <Resizable>
        <ResizablePanel defaultSize="200px" minSize="160px" maxSize="320px" />
        <ResizableHandle aria-label="Resize" />
        <ResizablePanel />
      </Resizable>,
    );
    expect(out).toContain("var(--resizable-panel-size, 200px)");
  });

  // The server sends the separator, its name and its direction; the values (aria-valuenow and the
  // rest), the tab stop and aria-controls are measured and written once the group is in the page.
  test("a handle is a separator across the group, with the name it was given", () => {
    const [handle] = handles(html(basic()));
    expect(handle?.[0]).toContain('role="separator"');
    expect(handle?.[0]).toContain('aria-orientation="vertical"');
    expect(handle?.[0]).toContain('aria-label="Resize files"');
    expect(handle?.[0]).toContain("touch-action:none");
  });

  test("the separator of a vertical group runs across it", () => {
    const [handle] = handles(html(basic({ orientation: "vertical" })));
    expect(handle?.[0]).toContain('aria-orientation="horizontal"');
  });

  test("a disabled handle leaves the tab order and says so", () => {
    const out = html(
      <Resizable>
        <ResizablePanel defaultSize={50} />
        <ResizableHandle disabled aria-label="Resize" />
        <ResizablePanel defaultSize={50} />
      </Resizable>,
    );
    const [handle] = handles(out);
    expect(handle?.[0]).toContain('aria-disabled="true"');
    expect(handle?.[0]).toContain("data-disabled");
    expect(handle?.[0]).not.toContain("tabindex");
  });

  test("a disabled group disables every handle", () => {
    const out = html(basic({ disabled: true }));
    expect(out).toMatch(/data-slot="resizable"[^>]*data-disabled/);
    expect(handles(out)[0]?.[0]).toContain("data-disabled");
  });

  // `layout` and `defaultLayout` are applied in the browser; the server renders each panel's own
  // `defaultSize`, which is why the docs say to prefer it with server rendering.
  test("the server renders the panels' own sizes, not the layout", () => {
    const out = html(basic({ defaultLayout: [25, 75] }));
    expect(out).toContain("var(--resizable-panel-size, 30%)");
    expect(out).not.toContain("25%");
  });

  test("a collapsible panel is open until it is folded", () => {
    const out = html(
      <Resizable>
        <ResizablePanel defaultSize={30} minSize={20} collapsible collapsedSize="48px" />
        <ResizableHandle aria-label="Resize" />
        <ResizablePanel />
      </Resizable>,
    );
    expect(out).not.toMatch(/\sdata-collapsed(=|\s|>)/);
  });
});

describe("the handle", () => {
  test("is a line by default and has a grip with withHandle", () => {
    const line = html(basic());
    expect(line).not.toContain('data-slot="resizable-grip"');
    const grip = html(
      <Resizable>
        <ResizablePanel />
        <ResizableHandle withHandle aria-label="Resize" />
        <ResizablePanel />
      </Resizable>,
    );
    expect(grip).toContain('data-slot="resizable-grip"');
    expect(grip).toMatch(
      /data-slot="resizable-grip"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-slot="resizable-grip"/,
    );
    expect(grip).toContain("<svg");
  });

  test("what is put inside replaces the grip", () => {
    const out = html(
      <Resizable>
        <ResizablePanel />
        <ResizableHandle withHandle aria-label="Resize">
          <i data-mine="" />
        </ResizableHandle>
        <ResizablePanel />
      </Resizable>,
    );
    expect(out).toContain("data-mine");
    expect(out).not.toContain('data-slot="resizable-grip"');
  });

  test("is named from the page's language when it was not given a name", () => {
    const unnamed = (
      <Resizable>
        <ResizablePanel />
        <ResizableHandle />
        <ResizablePanel />
      </Resizable>
    );
    expect(html(unnamed)).toContain(`aria-label="${en.resizableHandle}"`);
    const arabic = html(<MessagesProvider lang="ar">{unnamed}</MessagesProvider>);
    expect(arabic).toContain(`aria-label="${ar.resizableHandle}"`);
    expect(arabic).not.toContain(`aria-label="${en.resizableHandle}"`);
  });

  test("keeps the name it was given, and does not add one beside aria-labelledby", () => {
    const named = html(basic());
    expect(named).toContain('aria-label="Resize files"');
    expect(named).not.toContain(en.resizableHandle);
    const labelled = html(
      <Resizable>
        <ResizablePanel />
        <ResizableHandle aria-labelledby="title" />
        <ResizablePanel />
      </Resizable>,
    );
    expect(labelled).toContain('aria-labelledby="title"');
    expect(labelled).not.toContain("aria-label=");
  });
});

describe("the controller and the storage key", () => {
  test("a controller starts with no layout and is passed to the group", () => {
    const controller = createResizableController();
    expect(typeof controller.collapse).toBe("function");
    expect(typeof controller.expand).toBe("function");
    expect(typeof controller.resize).toBe("function");
    expect(typeof controller.setLayout).toBe("function");
    expect(typeof controller.getLayout).toBe("function");
    expect(typeof controller.isCollapsed).toBe("function");
    expect(() => html(basic({ controller }))).not.toThrow();
  });

  test("the storage key names a saved layout", () => {
    expect(resizableStorageKey("editor")).toContain("editor");
  });
});

describe("messages", () => {
  test("the default name of a handle is in both languages", () => {
    expect(en.resizableHandle).toBe("Resize panels");
    expect(ar.resizableHandle).toBe("تغيير حجم اللوحات");
    expect(ar.resizableHandle).toMatch(/[؀-ۿ]/);
  });
});

describe("source rules", () => {
  test("starts with the SPDX line and is a client module", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
    expect(source).toContain('"use client"');
  });

  test("uses logical CSS only", () => {
    const physical =
      /(?:^|[\s"'`:])(?:-?(?:ml|mr|pl|pr)-|text-(?:left|right)\b|rounded-(?:l|r|tl|tr|bl|br)\b|border-(?:l|r)\b|(?:left|right)-)/;
    for (const line of source.split("\n")) {
      if (line.trimStart().startsWith("//") || line.trimStart().startsWith("*")) continue;
      expect(physical.test(line)).toBe(false);
    }
  });

  test("takes every corner from the theme's radius tokens", () => {
    expect(source).toContain("--ok-radius-control-xs");
    expect(source).not.toMatch(/rounded-(?:sm|md|lg|xl|2xl|3xl|\[)/);
    expect(source).not.toMatch(/\d+px\)?\]?\s+rounded|border-radius/);
  });

  test("keeps no text of its own: the name comes from the messages", () => {
    expect(source).toContain("useMessages");
    expect(source).not.toMatch(/aria-label=["'][A-Za-z]/);
  });

  test("icons come from the free Hugeicons pack and the grip is hidden from assistive technology", () => {
    expect(source).toContain("@hugeicons/core-free-icons");
    expect(source).toContain('aria-hidden="true"');
  });

  test("the change of color is off under reduced motion", () => {
    expect(source.match(/motion-reduce:/g)?.length).toBeGreaterThanOrEqual(2);
  });

  test("the focus bar and the hover bar follow the theme's tokens", () => {
    expect(source).toContain("--ok-ring-color");
    expect(source).toContain("--border-strong");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
