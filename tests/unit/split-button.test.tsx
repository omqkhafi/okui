// SPDX-License-Identifier: Apache-2.0
// Static markup only: there is no DOM here, so the menu and the waiting are checked in a browser.
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { SplitButton } from "../../registry/okui/components/split-button";

const ITEMS = [{ value: "draft", label: "Save as draft" }];

const buttons = (html: string) => html.match(/<button[^>]*>/g) ?? [];

describe("split button", () => {
  test("is a named group of the action and its menu button", () => {
    const html = renderToStaticMarkup(<SplitButton items={ITEMS}>Publish</SplitButton>);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Publish"');
    const [action, menu] = buttons(html);
    expect(buttons(html)).toHaveLength(2);
    expect(action).not.toContain("aria-haspopup");
    expect(menu).toContain('aria-haspopup="menu"');
    expect(menu).toContain('aria-expanded="false"');
    expect(menu).toContain('aria-label="Publish: more options"');
  });

  test("a label that is not text gives the plain name, and menuLabel replaces it", () => {
    const plain = renderToStaticMarkup(
      <SplitButton items={ITEMS}>
        <span>Publish</span>
      </SplitButton>,
    );
    expect(plain).toContain('aria-label="More options"');
    const named = renderToStaticMarkup(
      <SplitButton items={ITEMS} menuLabel="Other ways to publish">
        Publish
      </SplitButton>,
    );
    expect(named).toContain('aria-label="Other ways to publish"');
  });

  test("both halves take the variant and the size", () => {
    const html = renderToStaticMarkup(
      <SplitButton items={ITEMS} variant="secondary" size="sm">
        Publish
      </SplitButton>,
    );
    expect(html.match(/data-variant="secondary"/g)).toHaveLength(2);
    expect(buttons(html)[1]).toContain("h-(--ok-control-sm) w-(--ok-control-sm)");
  });

  test("the menu half balances the group's 1px seam, so its icon sits on whole pixels", () => {
    const html = renderToStaticMarkup(
      <SplitButton items={ITEMS} size="sm">
        Publish
      </SplitButton>,
    );
    expect(buttons(html)[0]).not.toContain("pe-px");
    expect(buttons(html)[1]).toContain("not-forced-colors:pe-px");
  });

  test("disabled and a controlled loading close the menu button", () => {
    const off = renderToStaticMarkup(
      <SplitButton items={ITEMS} disabled>
        Publish
      </SplitButton>,
    );
    for (const button of buttons(off)) expect(button).toContain("disabled");
    const busy = renderToStaticMarkup(
      <SplitButton items={ITEMS} state="loading">
        Publish
      </SplitButton>,
    );
    expect(buttons(busy)[1]).toContain('disabled=""');
  });
});
