// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { ScrubInput } from "../../registry/okui/components/scrub-input";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { resolveMessages } from "../../registry/okui/lib/messages";

const html = (element: React.ReactElement) => renderToStaticMarkup(element);
const control = (markup: string) => /<input(?![^>]*type="hidden")[^>]*>/.exec(markup)?.[0] ?? "";
const attr = (tag: string, name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];

describe("ScrubInput markup", () => {
  test("the field is a spin button with its value, limits and text", () => {
    const tag = control(
      html(<ScrubInput label="W" defaultValue={24} min={0} max={100} unit="px" />),
    );
    expect(attr(tag, "role")).toBe("spinbutton");
    expect(attr(tag, "aria-valuenow")).toBe("24");
    expect(attr(tag, "aria-valuemin")).toBe("0");
    expect(attr(tag, "aria-valuemax")).toBe("100");
    expect(attr(tag, "aria-valuetext")).toBe("24 px");
    expect(attr(tag, "value")).toBe("24");
  });

  test("an empty field has no value to read", () => {
    const tag = control(html(<ScrubInput label="W" aria-label="Width" />));
    expect(attr(tag, "aria-valuenow")).toBeUndefined();
    expect(attr(tag, "aria-valuetext")).toBeUndefined();
  });

  test("the label is a real label for the field, and the handle is not a button", () => {
    const markup = html(<ScrubInput label="Width" defaultValue={1} />);
    const id = attr(control(markup), "id");
    expect(id).toBeTruthy();
    expect(markup).toContain(`<label for="${id}"`);
    expect(markup).toContain('data-slot="scrub-input-handle"');
    expect(markup).not.toContain("<button");
  });

  test("a label of any kind can be left out, and the aria-label names the field", () => {
    const markup = html(<ScrubInput aria-label="Opacity" defaultValue={1} />);
    expect(markup).not.toContain("<label");
    expect(attr(control(markup), "aria-label")).toBe("Opacity");
  });

  test("the number is written in the format, with Western digits in both languages", () => {
    const en = html(<ScrubInput label="x" defaultValue={1234.5} />);
    expect(attr(control(en), "value")).toBe("1,234.5");
    const ar = html(
      <MessagesProvider lang="ar">
        <ScrubInput label="x" defaultValue={1234.5} />
      </MessagesProvider>,
    );
    expect(attr(control(ar), "value")).toMatch(/^1[,٬]234[.٫]5$/);
    expect(attr(control(ar), "value")).not.toMatch(/[٠-٩]/);
  });

  test("numerals writes the digits of another system", () => {
    const tag = control(html(<ScrubInput label="x" defaultValue={42} numerals="arabic" />));
    expect(attr(tag, "value")).toBe("٤٢");
  });

  test("the format takes Intl options", () => {
    const tag = control(
      html(<ScrubInput label="x" defaultValue={0.5} format={{ style: "percent" }} />),
    );
    expect(attr(tag, "value")).toBe("50%");
  });

  test("the digits of a step show: a step of 0.05 keeps two", () => {
    const tag = control(html(<ScrubInput label="x" defaultValue={0.35} step={0.05} />));
    expect(attr(tag, "value")).toBe("0.35");
  });

  test("name submits the bare number from a hidden field", () => {
    const markup = html(<ScrubInput label="x" name="width" defaultValue={1280} unit="px" />);
    expect(markup).toMatch(/<input[^>]*type="hidden"[^>]*name="width"[^>]*value="1280"/);
  });

  test("a disabled field keeps the handle from dragging", () => {
    const markup = html(<ScrubInput label="x" defaultValue={1} disabled />);
    expect(markup).toContain("cursor-default");
    expect(markup).not.toContain("cursor-ew-resize touch-pan-y hover");
  });

  test("a field that can be dragged says so with the resize cursor and lets the page scroll up and down", () => {
    const markup = html(<ScrubInput label="x" defaultValue={1} />);
    expect(markup).toContain("cursor-ew-resize");
    expect(markup).toContain("touch-pan-y");
    const area = html(<ScrubInput label="x" scrubArea="field" defaultValue={1} />);
    expect(area).toContain('data-scrub-area="field"');
    expect(area).toContain("cursor-ew-resize touch-pan-y select-none");
  });

  test("a read-only field is not a drag handle", () => {
    const markup = html(<ScrubInput label="x" defaultValue={1} readOnly />);
    expect(markup).toContain("cursor-default");
  });

  test("the look and the size are on the root", () => {
    const markup = html(<ScrubInput label="x" defaultValue={1} variant="soft" size="lg" />);
    expect(markup).toContain('data-variant="soft"');
    expect(markup).toContain('data-size="lg"');
  });

  test("a track fills to where the value sits", () => {
    const markup = html(<ScrubInput label="x" defaultValue={25} min={0} max={100} track />);
    expect(markup).toContain("width:25%");
    expect(html(<ScrubInput label="x" defaultValue={25} min={0} max={100} />)).not.toContain(
      "scrub-input-track",
    );
  });

  test("the polite status is empty until a drag ends", () => {
    const markup = html(<ScrubInput label="x" defaultValue={1} />);
    expect(markup).toMatch(/<span role="status" aria-live="polite" class="sr-only"><\/span>/);
  });

  test("an invalid field says so", () => {
    const tag = control(html(<ScrubInput label="x" defaultValue={1} invalid />));
    expect(attr(tag, "aria-invalid")).toBe("true");
  });
});

describe("the words", () => {
  test("a drag is announced in both languages", () => {
    expect(resolveMessages("en").scrubSet("42 px")).toBe("Set to 42 px");
    expect(resolveMessages("en").scrubCanceled("40")).toBe("Back to 40");
    expect(resolveMessages("ar").scrubSet("42")).toMatch(/[؀-ۿ]/);
    expect(resolveMessages("ar").scrubCanceled("40")).toMatch(/[؀-ۿ]/);
  });
});

describe("the source", () => {
  const source = readFileSync("registry/okui/components/scrub-input.tsx", "utf8");

  test("it does not force a direction on the parts of the UI SDK", () => {
    // Only the stand-in cursor, which is placed by window coordinates, sets one.
    expect(source.match(/dir="ltr"/g)?.length).toBe(1);
  });

  test("it takes every radius from the theme tokens", () => {
    expect(source).not.toMatch(/rounded-(full|sm|md|lg|xl|2xl|3xl)\b/);
    expect(source).toMatch(/rounded-\(--ok-radius-control\)/);
  });

  test("it asks the browser for the pointer lock on a mouse only, and lets touch scroll the page", () => {
    expect(source).toMatch(/pointerType === "mouse"/);
    expect(source).toContain("touch-pan-y");
  });

  test("a drag ends with Escape, a lost pointer, and the lock being taken back", () => {
    expect(source).toContain('key.key !== "Escape"');
    expect(source).toContain("pointercancel");
    expect(source).toContain("pointerlockchange");
  });
});
