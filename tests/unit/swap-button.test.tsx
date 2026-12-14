// SPDX-License-Identifier: Apache-2.0
// Static markup only: there is no DOM here, so the presses and the waiting are checked in a browser.
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "../../registry/okui/components/button";
import { SwapButton, type SwapState } from "../../registry/okui/components/swap-button";

const STATES: SwapState[] = [
  { value: "follow", label: "Follow" },
  { value: "following", label: "Following", variant: "secondary", tone: "success" },
];

describe("swap button", () => {
  test("opens on the first state, with its value and the button's own variant", () => {
    const html = renderToStaticMarkup(<SwapButton states={STATES} variant="ghost" />);
    expect(html).toContain("Follow");
    expect(html).not.toContain("Following");
    expect(html).toContain('data-value="follow"');
    expect(html).toContain('data-variant="ghost"');
  });

  test("a state brings its variant and tone, and a success state draws a check", () => {
    const html = renderToStaticMarkup(<SwapButton states={STATES} defaultValue="following" />);
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain("bg-success/12");
    expect(html).toContain("<svg");
    // The state a page opens with is simply there.
    expect(html).not.toContain('class="ok-draw');
  });

  test("a destructive state is one a person confirms", () => {
    const html = renderToStaticMarkup(
      <SwapButton states={[{ value: "remove", label: "Remove", variant: "destructive" }]} />,
    );
    expect(html).toContain("data-agent-confirm");
  });

  test("with no states it draws nothing", () => {
    expect(renderToStaticMarkup(<SwapButton states={[]} />)).toBe("");
  });
});

describe("button tone and result", () => {
  test("a success state takes the success tint over its variant", () => {
    const html = renderToStaticMarkup(<Button state="success">Save</Button>);
    expect(html).toContain("bg-success/12");
    expect(html).not.toContain("bg-primary");
  });

  test("a link takes the color alone", () => {
    const html = renderToStaticMarkup(
      <Button variant="link" tone="success">
        Saved
      </Button>,
    );
    expect(html).toContain("text-success");
    expect(html).not.toContain("bg-success/12");
  });
});
