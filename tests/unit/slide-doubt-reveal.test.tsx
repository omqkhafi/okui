// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { DoubtButton } from "../../registry/okui/components/doubt-button";
import { RevealButton } from "../../registry/okui/components/reveal-button";
import { SlideButton, slideStep } from "../../registry/okui/components/slide-button";

describe("slideStep", () => {
  test("an arrow key moves a quarter of the track", () => {
    expect(slideStep(0, 1)).toBe(25);
    expect(slideStep(50, 49)).toBe(25);
    expect(slideStep(75, 76)).toBe(100);
    expect(slideStep(10, 9)).toBe(0);
  });

  test("Home and End go to the ends", () => {
    expect(slideStep(25, 100)).toBe(100);
    expect(slideStep(75, 0)).toBe(0);
  });
});

describe("SlideButton", () => {
  const html = renderToStaticMarkup(<SlideButton label="Slide to pay" />);

  test("the handle is a named slider marked for a person to confirm", () => {
    expect(html).toContain('type="range"');
    expect(html).toContain('aria-label="Slide to pay"');
    expect(html).toContain("data-agent-confirm=");
  });

  test("the track does not take presses", () => {
    expect(html).toContain("pointer-events-none");
    expect(html).toContain("pointer-events-auto");
  });
});

describe("DoubtButton", () => {
  test("rests on its label and asks nothing yet", () => {
    const html = renderToStaticMarkup(<DoubtButton>Delete</DoubtButton>);
    expect(html).toContain("Delete");
    expect(html).toContain('data-step="0"');
    expect(html).not.toContain("Are you sure?");
  });
});

describe("RevealButton", () => {
  const html = renderToStaticMarkup(<RevealButton label="API key" secret="sk_live_9xQ4" />);

  test("the secret is not in the page while it is hidden", () => {
    expect(html).not.toContain("sk_live_9xQ4");
    expect(html).toContain("•••• ••••");
    expect(html).toContain('aria-pressed="false"');
  });

  test("only the eye is a button; the value is read, not pressed", () => {
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Show API key"');
    expect(html).toContain('role="group"');
  });

  test("showing it is marked for a person to confirm, and held by default", () => {
    expect(html).toContain("data-agent-confirm=");
    expect(html).toContain("Press and hold to show");
  });
});
