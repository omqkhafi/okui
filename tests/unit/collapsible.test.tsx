// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Collapsible,
  CollapsibleDescription,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
  CollapsibleIndicator,
  createCollapsibleController,
  useCollapsible,
} from "../../registry/okui/components/collapsible";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/collapsible.tsx"), "utf8");
// What the server sends: the markup of the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

const basic = (props: React.ComponentProps<typeof Collapsible> = {}) => (
  <Collapsible {...props}>
    <CollapsibleTrigger>Order details</CollapsibleTrigger>
    <CollapsiblePanel>Two linen shirts</CollapsiblePanel>
  </Collapsible>
);

describe("Collapsible on the server (the real UI SDK)", () => {
  test("starts closed: the trigger says so and the panel is out of the page", () => {
    const html = server(basic());
    expect(html).toContain('data-slot="collapsible"');
    expect(html).toContain('data-slot="collapsible-trigger"');
    expect(html).toMatch(/<button[^>]*aria-expanded="false"/);
    expect(html).toContain("data-closed");
    expect(html).not.toContain("Two linen shirts");
    expect(html).not.toContain("aria-controls");
  });

  test("defaultOpen shows the panel, and the trigger points at it", () => {
    const html = server(basic({ defaultOpen: true }));
    expect(html).toMatch(/<button[^>]*aria-expanded="true"/);
    expect(html).toContain("Two linen shirts");
    const controls = /aria-controls="([^"]+)"/.exec(html)?.[1];
    expect(controls).toBeTruthy();
    expect(html).toContain(`id="${controls}"`);
    expect(html).toContain("data-open");
  });

  test("the trigger is a native button of type button", () => {
    expect(server(basic())).toMatch(/<button[^>]*type="button"/);
  });

  test("a disabled one says so on the trigger, which stays focusable", () => {
    const html = server(basic({ disabled: true }));
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain("data-disabled");
    expect(html).not.toMatch(/<button[^>]*\sdisabled(=|\s|>)/);
  });

  test("keepMounted keeps the closed panel in the page, hidden", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger>Note</CollapsibleTrigger>
        <CollapsiblePanel keepMounted>Kept text</CollapsiblePanel>
      </Collapsible>,
    );
    expect(html).toContain("Kept text");
    expect(html).toMatch(/data-slot="collapsible-panel"[^>]*hidden/);
  });

  test("hiddenUntilFound keeps the closed panel in the page too", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger>Ingredients</CollapsibleTrigger>
        <CollapsiblePanel hiddenUntilFound>Cardamom</CollapsiblePanel>
      </Collapsible>,
    );
    expect(html).toContain("Cardamom");
  });

  test("a controlled open wins over the default", () => {
    const html = server(basic({ open: false, defaultOpen: true }));
    expect(html).toMatch(/aria-expanded="false"/);
    expect(html).not.toContain("Two linen shirts");
  });

  test("a controller is created by the library and passed through", () => {
    const controller = createCollapsibleController();
    expect(typeof controller.toggle).toBe("function");
    expect(() => server(basic({ controller }))).not.toThrow();
  });
});

describe("Collapsible looks", () => {
  test("the default has no surface and no sides to its padding", () => {
    const html = server(basic());
    expect(html).toContain('data-variant="default"');
    expect(html).toContain('data-size="default"');
    expect(html).not.toContain("[--ok-collapsible-x:");
    expect(html).not.toContain("bg-(--ok-fill-1)");
    expect(html).not.toContain("border-(--ok-edge)");
  });

  test("soft is a step of fill with a surface radius, and nothing draws an edge", () => {
    const soft = server(basic({ variant: "soft" }));
    expect(soft).toContain('data-variant="soft"');
    expect(soft).toContain("bg-(--ok-fill-1)");
    expect(soft).toContain("rounded-(--ok-radius-surface)");
    expect(soft).toContain("[--ok-collapsible-x:var(--ok-space-inset-sm)]");
    expect(soft).not.toContain("border-(--ok-edge)");
    expect(source).not.toContain("border-(--ok-edge)");
  });

  test("size puts the trigger on a step of the row ladder", () => {
    expect(server(basic({ size: "sm" }))).toContain("[--ok-collapsible-row:var(--ok-row-sm)]");
    expect(server(basic({ size: "sm" }))).toContain("ok-step-xs");
    expect(server(basic({ size: "lg" }))).toContain("[--ok-collapsible-row:var(--ok-row-lg)]");
    expect(server(basic({ size: "lg" }))).toContain("ok-step-base");
    expect(server(basic())).toContain("[--ok-collapsible-row:var(--ok-row-md)]");
    expect(server(basic())).toContain("min-h-(--ok-collapsible-row)");
  });

  test("className reaches the root and the panel className reaches its content", () => {
    const html = server(
      <Collapsible className="my-root" defaultOpen>
        <CollapsibleTrigger className="my-trigger">T</CollapsibleTrigger>
        <CollapsiblePanel className="my-content">P</CollapsiblePanel>
      </Collapsible>,
    );
    expect(html).toMatch(/class="[^"]*my-root"[^>]*data-slot="collapsible"/);
    expect(html).toMatch(/class="[^"]*my-trigger"[^>]*data-slot="collapsible-trigger"/);
    expect(html).toMatch(/data-slot="collapsible-content" class="[^"]*my-content"/);
  });
});

describe("CollapsibleTrigger indicator", () => {
  test("has a chevron that turns with the state, hidden from a screen reader", () => {
    const html = server(basic());
    expect(html).toContain('data-slot="collapsible-indicator"');
    expect(html).toContain("group-data-open/collapsible:rotate-180");
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
  });

  test("indicator={false} removes it", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger indicator={false}>T</CollapsibleTrigger>
      </Collapsible>,
    );
    expect(html).not.toContain("collapsible-indicator");
  });

  test("a node of your own replaces it and is not turned", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger indicator={<b>+</b>}>T</CollapsibleTrigger>
      </Collapsible>,
    );
    expect(html).toContain("<b>+</b>");
    expect(html).not.toContain("rotate-180");
  });

  test("indicatorPosition start puts it before the text, end after", () => {
    const at = (position: "start" | "end") =>
      server(
        <Collapsible>
          <CollapsibleTrigger indicator={<b>X</b>} indicatorPosition={position}>
            Label
          </CollapsibleTrigger>
        </Collapsible>,
      );
    expect(at("start").indexOf("<b>X</b>")).toBeLessThan(at("start").indexOf("Label"));
    expect(at("end").indexOf("<b>X</b>")).toBeGreaterThan(at("end").indexOf("Label"));
  });

  test("the trigger takes a render function that reads the state", () => {
    const html = server(
      <Collapsible defaultOpen>
        <CollapsibleTrigger>{(state) => (state.open ? "Hide" : "Show")}</CollapsibleTrigger>
      </Collapsible>,
    );
    expect(html).toContain("Hide");
    expect(html).not.toContain("Show");
  });

  test("a title and a description stack in the trigger", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger>
          <CollapsibleTitle>Order</CollapsibleTitle>
          <CollapsibleDescription>3 items</CollapsibleDescription>
        </CollapsibleTrigger>
      </Collapsible>,
    );
    expect(html).toContain('data-slot="collapsible-title"');
    expect(html).toContain('data-slot="collapsible-description"');
    expect(html).toContain("flex-col");
  });
});

describe("Collapsible motion", () => {
  test("a spring is the default, written as a CSS curve so it stays a transition", () => {
    const html = server(basic({ defaultOpen: true }));
    expect(html).toContain('data-motion="spring"');
    expect(html).toContain("[--ok-collapsible-ease:linear(0,");
    expect(html).toContain("[--ok-collapsible-dur:600ms]");
    expect(html).toContain("duration-(--ok-collapsible-dur)");
    expect(html).toContain("ease-(--ok-collapsible-ease)");
  });

  test("ease uses the menu duration, none has no travel", () => {
    const ease = server(basic({ motion: "ease" }));
    expect(ease).toContain('data-motion="ease"');
    expect(ease).toContain("[--ok-collapsible-ease:var(--ok-ease-out)]");
    expect(ease).toContain("[--ok-collapsible-dur:var(--ok-dur-menu)]");
    // `none` sets no curve: the panel's transition is off where it is drawn.
    const none = server(basic({ motion: "none", defaultOpen: true }));
    expect(none).toContain('data-motion="none"');
    expect(none).not.toContain("[--ok-collapsible-dur:");
    expect(none).toContain("group-data-[motion=none]/collapsible:transition-none");
  });

  test("a closing panel always takes the quick ease-out", () => {
    const html = server(basic({ defaultOpen: true }));
    expect(html).toContain("data-ending-style:ease-(--ok-ease-out)");
    expect(html).toContain("data-ending-style:duration-(--ok-dur-menu)");
  });

  test("the curve is written into the source as a whole class, where Tailwind can read it", () => {
    expect(source).toContain('"[--ok-collapsible-ease:linear(0,0.059,');
    expect(source).not.toContain("${SPRING}");
  });

  test("the spring curve starts at 0, ends at 1 and overshoots by a few percent", () => {
    const curve = (/linear\(([^)]+)\)/.exec(source)?.[1] ?? "").split(",").map(Number);
    expect(curve[0]).toBe(0);
    expect(curve.at(-1)).toBe(1);
    const peak = Math.max(...curve);
    expect(peak).toBeGreaterThan(1.01);
    expect(peak).toBeLessThan(1.06);
  });
});

describe("useCollapsible and CollapsibleIndicator", () => {
  function Reader() {
    const { open, disabled } = useCollapsible();
    return <i data-state={`${open}-${disabled}`} />;
  }

  test("a part inside reads the state, closed, open and disabled", () => {
    const closed = server(
      <Collapsible>
        <Reader />
      </Collapsible>,
    );
    expect(closed).toContain('data-state="false-false"');
    const open = server(
      <Collapsible defaultOpen>
        <Reader />
      </Collapsible>,
    );
    expect(open).toContain('data-state="true-false"');
    const disabled = server(
      <Collapsible disabled>
        <Reader />
      </Collapsible>,
    );
    expect(disabled).toContain('data-state="false-true"');
  });

  test("a controlled one reports the open it was given", () => {
    const html = server(
      <Collapsible open>
        <Reader />
      </Collapsible>,
    );
    expect(html).toContain('data-state="true-false"');
  });

  test("outside a Collapsible it says so", () => {
    expect(() => server(<Reader />)).toThrow("Collapsible");
  });

  test("the indicator is its own part: place it yourself under indicator={false}", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger indicator={false}>
          Text
          <CollapsibleIndicator className="my-sign" />
        </CollapsibleTrigger>
      </Collapsible>,
    );
    expect(html.match(/data-slot="collapsible-indicator"/g)).toHaveLength(1);
    expect(html).toContain("my-sign");
  });

  test("render makes the trigger another element and leaves its layout to it", () => {
    const html = server(
      <Collapsible>
        <CollapsibleTrigger render={<a href="#x" />}>Link trigger</CollapsibleTrigger>
      </Collapsible>,
    );
    expect(html).toContain("<a ");
    expect(html).toContain("Link trigger");
    expect(html).not.toContain("group/collapsible-trigger");
  });
});

describe("the source", () => {
  test("uses logical properties only", () => {
    expect(findPhysical(source, "collapsible.tsx")).toEqual([]);
  });

  test("animates the measured height, and the panel carries no padding of its own", () => {
    expect(source).toContain("h-(--collapsible-panel-height)");
    expect(source).toContain("data-starting-style:h-0");
    expect(source).toContain("data-ending-style:h-0");
    expect(source).toContain("motion-reduce:transition-none");
  });

  test("sends open and close to the feedback seam for a press, not for a cancel", () => {
    expect(source).toContain('emit(open ? "open" : "close"');
    expect(source).toContain("details.canceled");
  });

  test("keeps no English of its own and imports OKUI icons", () => {
    expect(source).toContain("@/lib/okui/icons/");
    expect(source).not.toMatch(/aria-label="[A-Z]/);
  });
});
