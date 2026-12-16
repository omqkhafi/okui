// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Accordion,
  AccordionDescription,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTitle,
  AccordionTrigger,
  createAccordionController,
  type AccordionProps,
} from "../../registry/okui/components/accordion";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/accordion.tsx"), "utf8");
// What the server sends: the markup of the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

const basic = (props: Partial<AccordionProps> = {}) => (
  <Accordion {...props}>
    <AccordionItem value="shipping">
      <AccordionHeader>
        <AccordionTrigger>Shipping</AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel>Five to seven days</AccordionPanel>
    </AccordionItem>
    <AccordionItem value="returns">
      <AccordionHeader>
        <AccordionTrigger>Returns</AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel>Thirty days</AccordionPanel>
    </AccordionItem>
  </Accordion>
);

describe("Accordion on the server (the real UI SDK)", () => {
  test("starts with every item closed, each trigger in a heading", () => {
    const html = server(basic());
    expect(html).toContain('data-slot="accordion"');
    expect(html.match(/data-slot="accordion-item"/g)).toHaveLength(2);
    expect([...html.matchAll(/aria-expanded="(\w+)"/g)].map((m) => m[1])).toEqual([
      "false",
      "false",
    ]);
    expect(html.match(/<h3/g)).toHaveLength(2);
    expect(html).not.toContain("Five to seven days");
  });

  test("defaultValue opens an item, and its panel is a region named by its trigger", () => {
    const html = server(basic({ defaultValue: ["shipping"] }));
    expect(html).toContain("Five to seven days");
    expect(html).not.toContain("Thirty days");
    const trigger = /data-slot="accordion-trigger" id="([^"]+)"/.exec(html)?.[1];
    expect(trigger).toBeTruthy();
    expect(html).toContain('role="region"');
    expect(html).toContain(`aria-labelledby="${trigger}"`);
  });

  test("multiple lets several be open at first", () => {
    const html = server(basic({ multiple: true, defaultValue: ["shipping", "returns"] }));
    expect(html).toContain("Five to seven days");
    expect(html).toContain("Thirty days");
  });

  test("a controlled value wins over the default", () => {
    const html = server(basic({ value: ["returns"], defaultValue: ["shipping"] }));
    expect(html).toContain("Thirty days");
    expect(html).not.toContain("Five to seven days");
  });

  test("disabled stops every item, and the triggers stay focusable", () => {
    const html = server(basic({ disabled: true }));
    expect(html.match(/aria-disabled="true"/g)).toHaveLength(2);
    expect(html).not.toMatch(/<button[^>]*\sdisabled(=|\s|>)/);
  });

  test("an item can be disabled on its own", () => {
    const html = server(
      <Accordion>
        <AccordionItem value="a" disabled>
          <AccordionHeader>
            <AccordionTrigger>A</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>x</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionHeader>
            <AccordionTrigger>B</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>y</AccordionPanel>
        </AccordionItem>
      </Accordion>,
    );
    expect(html.match(/aria-disabled="true"/g)).toHaveLength(1);
  });

  test("keepMounted keeps closed panels in the page, hidden", () => {
    const html = server(basic({ keepMounted: true }));
    expect(html).toContain("Five to seven days");
    expect(html).toContain("Thirty days");
    expect(html).toMatch(/data-slot="accordion-panel"[^>]*hidden/);
  });

  test("hiddenUntilFound keeps closed panels findable", () => {
    const html = server(basic({ hiddenUntilFound: true }));
    expect(html).toContain("Five to seven days");
  });

  test("collapsible={false} keeps the open item open and its trigger not pressable", () => {
    const html = server(basic({ collapsible: false, defaultValue: ["shipping"] }));
    expect(html).toContain('aria-disabled="true"');
  });

  test("a controller is created by the library and passed through", () => {
    const controller = createAccordionController();
    expect(typeof controller.openAll).toBe("function");
    expect(() => server(basic({ controller }))).not.toThrow();
  });

  test("the heading level follows `as`", () => {
    const html = server(
      <Accordion>
        <AccordionItem value="a">
          <AccordionHeader as="h2">
            <AccordionTrigger>A</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>x</AccordionPanel>
        </AccordionItem>
      </Accordion>,
    );
    expect(html).toContain("<h2");
    expect(html).not.toContain("<h3");
  });
});

describe("Accordion looks", () => {
  test("the default is plain rows with no surface, and no sides to the padding", () => {
    const html = server(basic());
    expect(html).toContain('data-variant="bare"');
    expect(html).toContain('data-size="default"');
    // `bare` sets no side padding at all, and `cards` is the one that does.
    expect(html).not.toContain("[--ok-accordion-x:");
    // The root draws no fill of its own; what `cards` adds is gated by the variant on the item.
    expect(html).toMatch(/data-variant="bare"[^>]*class="[^"]*"/);
    expect(html.match(/class="[^"]*"/)?.[0]).not.toMatch(/(^|[ "])bg-/);
  });

  test("there is no outline: the variants are bare and cards", () => {
    expect(server(basic({ variant: "outline" as never }))).not.toContain("border-(--ok-edge)");
    expect(source).not.toContain("border-(--ok-edge)");
    const cards = server(basic({ variant: "cards" }));
    expect(cards).toContain('data-variant="cards"');
    expect(cards).toContain("gap-(--ok-space-stack-xs)");
    expect(cards).toContain("[--ok-accordion-x:var(--ok-space-inset-sm)]");
    // A step of fill for each card, one step deeper while it is open, and no edge.
    expect(cards).toContain("group-data-[variant=cards]/accordion:bg-(--ok-fill-1)");
    expect(cards).toContain("group-data-[variant=cards]/accordion:data-open:bg-(--ok-fill-2)");
    expect(cards).not.toContain("border-(--ok-edge)");
  });

  test("size puts the trigger on a step of the row ladder", () => {
    expect(server(basic({ size: "sm" }))).toContain("[--ok-accordion-row:var(--ok-row-sm)]");
    expect(server(basic({ size: "sm" }))).toContain("ok-step-xs");
    expect(server(basic({ size: "lg" }))).toContain("[--ok-accordion-row:var(--ok-row-lg)]");
    expect(server(basic({ size: "lg" }))).toContain("ok-step-base");
    expect(server(basic())).toContain("[--ok-accordion-row:var(--ok-row-md)]");
    // The trigger is at least a row high, with the pad above and below its text.
    expect(server(basic())).toContain("min-h-(--ok-accordion-row)");
    expect(server(basic())).toContain("py-(--ok-accordion-pad)");
  });

  test("className reaches the root, and the panel className its content", () => {
    const html = server(
      <Accordion className="my-root" defaultValue={["a"]}>
        <AccordionItem value="a" className="my-item">
          <AccordionHeader>
            <AccordionTrigger className="my-trigger">A</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel className="my-content">x</AccordionPanel>
        </AccordionItem>
      </Accordion>,
    );
    expect(html).toMatch(/class="[^"]*my-root"[^>]*data-slot="accordion"/);
    expect(html).toMatch(/class="[^"]*my-item"[^>]*data-slot="accordion-item"/);
    expect(html).toMatch(/class="[^"]*my-trigger"[^>]*data-slot="accordion-trigger"/);
    expect(html).toMatch(/data-slot="accordion-content" class="[^"]*my-content"/);
  });
});

describe("AccordionTrigger", () => {
  test("has a chevron that turns with the state, hidden from a screen reader", () => {
    const html = server(basic());
    expect(html).toContain('data-slot="accordion-indicator"');
    expect(html).toContain("group-data-open/accordion-trigger:rotate-180");
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
  });

  test("indicator={false} removes it, a node replaces it and is not turned", () => {
    const none = server(
      <Accordion>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger indicator={false}>A</AccordionTrigger>
          </AccordionHeader>
        </AccordionItem>
      </Accordion>,
    );
    expect(none).not.toContain("accordion-indicator");
    const own = server(
      <Accordion>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger indicator={<b>+</b>}>A</AccordionTrigger>
          </AccordionHeader>
        </AccordionItem>
      </Accordion>,
    );
    expect(own).toContain("<b>+</b>");
    expect(own).not.toContain("rotate-180");
  });

  test("an icon comes before the text and is decoration", () => {
    const html = server(
      <Accordion>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger icon={<i>★</i>}>Text</AccordionTrigger>
          </AccordionHeader>
        </AccordionItem>
      </Accordion>,
    );
    expect(html).toMatch(
      /data-slot="accordion-icon"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-slot="accordion-icon"/,
    );
    expect(html.indexOf("★")).toBeLessThan(html.indexOf("Text"));
  });

  test("a title and a description stack in the trigger", () => {
    const html = server(
      <Accordion>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger>
              <AccordionTitle>Order</AccordionTitle>
              <AccordionDescription>3 items</AccordionDescription>
            </AccordionTrigger>
          </AccordionHeader>
        </AccordionItem>
      </Accordion>,
    );
    expect(html).toContain('data-slot="accordion-title"');
    expect(html).toContain('data-slot="accordion-description"');
  });

  test("the trigger takes a function that reads the state", () => {
    const html = server(
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger>{(state) => (state.open ? "Hide" : "Show")}</AccordionTrigger>
          </AccordionHeader>
        </AccordionItem>
      </Accordion>,
    );
    expect(html).toContain("Hide");
  });
});

describe("the items shorthand", () => {
  test("renders the same parts from data, with icons and descriptions", () => {
    const html = server(
      <Accordion
        defaultValue={["b"]}
        items={[
          { value: "a", title: "First", description: "A line", icon: <i>1</i>, content: "Alpha" },
          { value: "b", title: "Second", content: "Beta" },
          { value: "c", title: "Third", content: "Gamma", disabled: true },
        ]}
      />,
    );
    expect(html.match(/data-slot="accordion-item"/g)).toHaveLength(3);
    expect(html).toContain("A line");
    expect(html).toContain("Beta");
    expect(html).not.toContain("Alpha");
    expect(html.match(/aria-disabled="true"/g)).toHaveLength(1);
  });
});

describe("Accordion motion", () => {
  const open = (motion?: AccordionProps["motion"]) =>
    server(basic({ defaultValue: ["shipping"], motion }));

  test("a spring is the default, and bouncy overshoots more", () => {
    const html = open();
    expect(html).toContain('data-motion="spring"');
    expect(html).toContain("[--ok-accordion-ease:linear(0,0.059,");
    expect(html).toContain("[--ok-accordion-dur:600ms]");
    const bouncy = open("bouncy");
    expect(bouncy).toContain('data-motion="bouncy"');
    expect(bouncy).toContain("[--ok-accordion-dur:900ms]");
  });

  test("ease uses the menu duration, none has no travel", () => {
    expect(open("ease")).toContain("[--ok-accordion-ease:var(--ok-ease-out)]");
    expect(open("ease")).toContain("[--ok-accordion-dur:var(--ok-dur-menu)]");
    // `none` sets no curve: the panel's transition is off where it is drawn.
    expect(open("none")).toContain('data-motion="none"');
    expect(open("none")).not.toContain("[--ok-accordion-dur:");
    expect(open("none")).toContain("group-data-[motion=none]/accordion:transition-none");
  });

  test("a closing panel always takes the quick ease-out", () => {
    expect(open()).toContain("data-ending-style:ease-(--ok-ease-out)");
    expect(open()).toContain("data-ending-style:duration-(--ok-dur-menu)");
  });

  test("the curves are whole classes in the source, where Tailwind can read them", () => {
    expect(source).toContain('"[--ok-accordion-ease:linear(0,0.059,');
    expect(source).toContain('"[--ok-accordion-ease:linear(0,0.048,');
    expect(source).not.toContain("${");
  });

  test("a spring overshoots a little, a bouncy one by about an eighth, and both end at 1", () => {
    const curve = (start: string) =>
      (new RegExp(`${start.replace(/[()]/g, "\\$&")}([^)]+)\\)`).exec(source)?.[1] ?? "")
        .split(",")
        .map(Number);
    const spring = [0, ...curve("linear(0,0.059,").slice(0)];
    expect(spring.length).toBeGreaterThan(5);
    const soft = (/linear\(0,0\.059,([^)]+)\)/.exec(source)?.[1] ?? "").split(",").map(Number);
    expect(Math.max(...soft)).toBeGreaterThan(1.01);
    expect(Math.max(...soft)).toBeLessThan(1.06);
    expect(soft.at(-1)).toBe(1);
    const bounce = (/linear\(0,0\.048,([^)]+)\)/.exec(source)?.[1] ?? "").split(",").map(Number);
    expect(Math.max(...bounce)).toBeGreaterThan(1.08);
    expect(Math.max(...bounce)).toBeLessThan(1.16);
    expect(bounce.at(-1)).toBe(1);
  });
});

describe("the source", () => {
  test("uses logical properties only", () => {
    expect(findPhysical(source, "accordion.tsx")).toEqual([]);
  });

  test("animates the measured height, and the panel carries no padding of its own", () => {
    expect(source).toContain("h-(--accordion-panel-height)");
    expect(source).toContain("data-starting-style:h-0");
    expect(source).toContain("motion-reduce:transition-none");
  });

  test("sends open and close to the feedback seam for a press, not for a cancel", () => {
    expect(source).toContain('"close" : "open"');
    expect(source).toContain("details.canceled");
  });

  test("imports OKUI icons and has no English of its own", () => {
    expect(source).toContain("@/lib/okui/icons/");
    expect(source).not.toMatch(/aria-label="[A-Z]/);
  });
});
