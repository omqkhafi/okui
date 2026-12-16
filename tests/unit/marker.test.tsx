// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Marker } from "../../registry/okui/components/marker";
import { FlagIcon } from "../../registry/okui/lib/icons/flag";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Marker", () => {
  test("is a line of words, plain by default", () => {
    const out = html(<Marker>You switched to Atlas Large</Marker>);
    expect(out).toContain("You switched to Atlas Large");
    expect(out).toContain('data-slot="marker"');
    expect(out).toContain('data-variant="default"');
    expect(out).not.toContain("role=");
    expect(out).not.toContain("bg-(--ok-fill-2)");
  });

  test("soft puts the words on a fill", () => {
    const out = html(<Marker variant="soft">New messages</Marker>);
    expect(out).toContain('data-variant="soft"');
    expect(out).toContain("bg-(--ok-fill-2)");
  });

  test("a separator is a divider with the words in the line", () => {
    const out = html(<Marker variant="separator">Today</Marker>);
    expect(out).toContain('data-variant="separator"');
    expect(out.match(/h-px/g)?.length).toBe(2);
    expect(out).toContain("Today");
    expect(out).not.toContain("bg-(--ok-fill-2)");
  });

  test("align moves the words along the line, and in a separator the lines", () => {
    expect(html(<Marker align="start">x</Marker>)).toContain("justify-start");
    expect(html(<Marker align="end">x</Marker>)).toContain("justify-end");
    expect(html(<Marker>x</Marker>)).toContain("justify-center");
    const start = html(
      <Marker variant="separator" align="start">
        Today
      </Marker>,
    );
    expect(start.indexOf("w-6")).toBeLessThan(start.indexOf("Today"));
  });

  test("live announces it as a status, and only then", () => {
    expect(html(<Marker live>Reconnected</Marker>)).toContain('role="status"');
    expect(
      html(
        <Marker live variant="separator">
          Reconnected
        </Marker>,
      ),
    ).toContain('role="status"');
    expect(html(<Marker>Reconnected</Marker>)).not.toContain('role="status"');
  });

  test("an icon is a decoration and the tone colors only it", () => {
    const out = html(
      <Marker icon={FlagIcon} tone="warning">
        Check this
      </Marker>,
    );
    expect(out).toMatch(/<svg[^>]*aria-hidden="true"[^>]*class="[^"]*text-warning/);
    expect(out).toContain('data-tone="warning"');
    expect(out).not.toMatch(/<span[^>]*text-warning/);
    const plain = html(<Marker tone="destructive">No icon</Marker>);
    expect(plain).not.toContain("<svg");
  });

  test("a separator has no icon, and words follow their own direction", () => {
    expect(
      html(
        <Marker variant="separator" icon={FlagIcon}>
          Today
        </Marker>,
      ),
    ).not.toContain("<svg");
    expect(html(<Marker>مرحبا</Marker>)).toContain('dir="auto"');
  });

  test("uses logical classes only", () => {
    const out = html(
      <Marker variant="soft" icon={FlagIcon} align="start">
        x
      </Marker>,
    );
    expect(out).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/);
  });
});
