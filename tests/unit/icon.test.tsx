// SPDX-License-Identifier: Apache-2.0
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight02Icon,
  ArrowUp01Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Clock01Icon,
  PlayIcon,
  Redo02Icon,
  ReplyIcon,
  Search01Icon,
  SendIcon,
  SkipBackIcon,
  SkipForwardIcon,
  Tick02Icon,
  UndoIcon,
} from "@hugeicons/core-free-icons";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Icon, isDirectionalIcon } from "../../registry/okui/components/icon";

const DIRECTIONAL = [
  ArrowLeft01Icon,
  ArrowRight02Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  UndoIcon,
  Redo02Icon,
  SendIcon,
  ReplyIcon,
];
const NEVER_FLIP = [
  Search01Icon,
  Tick02Icon,
  Clock01Icon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  ArrowUp01Icon,
  ArrowDown01Icon,
];

describe("Icon", () => {
  test("is aria-hidden when it has no label", () => {
    const html = renderToStaticMarkup(<Icon icon={Search01Icon} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("aria-label");
    expect(html).not.toContain("role=");
  });

  test("exposes an image with a name, and drops aria-hidden, when aria-label is given", () => {
    const html = renderToStaticMarkup(<Icon icon={Search01Icon} aria-label="Search" />);
    expect(html).toContain('aria-label="Search"');
    expect(html).toContain('role="img"');
    expect(html).not.toContain("aria-hidden");
  });

  test("flip data attribute is set only for directional icons", () => {
    for (const icon of DIRECTIONAL) {
      expect(isDirectionalIcon(icon)).toBe(true);
      expect(renderToStaticMarkup(<Icon icon={icon} />)).toContain('data-ok-mirror="true"');
    }
    for (const icon of NEVER_FLIP) {
      expect(isDirectionalIcon(icon)).toBe(false);
      expect(renderToStaticMarkup(<Icon icon={icon} />)).not.toContain("data-ok-mirror");
    }
  });

  test('flip="never" opts a directional icon out', () => {
    expect(renderToStaticMarkup(<Icon icon={ArrowLeft01Icon} flip="never" />)).not.toContain(
      "data-ok-mirror",
    );
  });

  test("mirroring is a data attribute, never a physical class", () => {
    const html = renderToStaticMarkup(<Icon icon={ArrowLeft01Icon} className="size-4" />);
    expect(html).toContain('class="size-4"');
    expect(html).not.toMatch(/scale-x|rtl:|-scale/);
  });

  test("default stroke comes from the token; an explicit strokeWidth overrides it locally", () => {
    expect(renderToStaticMarkup(<Icon icon={Search01Icon} />)).not.toContain("--ok-icon-stroke");
    expect(renderToStaticMarkup(<Icon icon={Search01Icon} strokeWidth={2} />)).toContain(
      "--ok-icon-stroke:2",
    );
    expect(renderToStaticMarkup(<Icon icon={Search01Icon} />)).toContain('data-ok-icon=""');
  });

  test("size and color pass through", () => {
    const html = renderToStaticMarkup(<Icon icon={Search01Icon} size={32} color="red" />);
    expect(html).toContain('width="32"');
    expect(html).toContain('color="red"');
  });
});
