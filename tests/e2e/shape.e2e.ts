// SPDX-License-Identifier: Apache-2.0
import { expect, test, type Page } from "@playwright/test";

import { open } from "./helpers";

// Which radius token each component reads.
const FOLLOWS = {
  button: "control",
  input: "control",
  badge: "badge",
  checkbox: "check",
  avatar: "avatar",
  card: "surface-lg",
  skeleton: "control",
} as const;
const COMPONENTS = Object.keys(FOLLOWS) as (keyof typeof FOLLOWS)[];
const PRESETS = ["sharp", "rounded", "pill"] as const;
type Preset = (typeof PRESETS)[number];

async function fixtures(page: Page) {
  await open(page, "/lab/shapes");
}

// The radius of every sample in a group, and of a probe that reads the token itself from the same
// place in the tree: a component follows the preset when the two agree.
async function radii(page: Page, group: "#page-samples" | "#container-samples") {
  return page.evaluate(
    ([root, follows]) => {
      const scope = document.querySelector(root!)!;
      const radius = (el: Element) => getComputedStyle(el).borderTopLeftRadius;
      const token = (name: string) => {
        const probe = document.createElement("div");
        probe.style.borderRadius = `var(--ok-radius-${name})`;
        scope.append(probe);
        const value = radius(probe);
        probe.remove();
        return value;
      };
      const out: Record<string, { own: string; token: string; classed: string }> = {};
      for (const [name, tokenName] of Object.entries(follows as Record<string, string>)) {
        out[name] = {
          own: radius(scope.querySelector(`[data-testid=${name}]`)!),
          token: token(tokenName),
          classed: radius(scope.querySelector(`[data-testid=${name}-class]`)!),
        };
      }
      return out;
    },
    [group, FOLLOWS] as const,
  );
}

const setShape = (page: Page, selector: string, preset: Preset | null) =>
  page.evaluate(
    ([target, value]) => {
      const el = document.querySelector(target!)!;
      if (value) el.setAttribute("data-ok-shape", value);
      else el.removeAttribute("data-ok-shape");
    },
    [selector, preset] as const,
  );

// What each preset should look like, so "follows" cannot pass by both sides being the same default.
const EXPECTED: Record<
  Preset,
  {
    control: string;
    badge: string;
    check: string;
    avatar: string;
    surface: string;
    "surface-lg": string;
  }
> = {
  sharp: {
    control: "0px",
    badge: "0px",
    check: "0px",
    avatar: "0px",
    surface: "0px",
    "surface-lg": "0px",
  },
  rounded: {
    control: "8px",
    badge: "4px",
    check: "2.66667px",
    avatar: "8px",
    surface: "8px",
    "surface-lg": "12px",
  },
  pill: {
    control: "9999px",
    badge: "9999px",
    check: "4px",
    avatar: "9999px",
    surface: "16px",
    "surface-lg": "24px",
  },
};

// With no preset: controls and surfaces at radius-lg, the badge a pill, the check a third of it.
const DEFAULT = {
  control: "8px",
  badge: "9999px",
  check: "2.66667px",
  avatar: "9999px",
  surface: "8px",
  "surface-lg": "12px",
} as const;

test.describe("shape presets", () => {
  for (const preset of PRESETS) {
    test(`${preset} on <html> reaches Button, Input, Badge, Checkbox, Avatar, Card and Skeleton`, async ({
      page,
    }) => {
      await fixtures(page);
      await setShape(page, "html", preset);
      for (const group of ["#page-samples", "#container-samples"] as const) {
        const seen = await radii(page, group);
        for (const name of COMPONENTS) {
          expect({ preset, group, name, own: seen[name]!.own }).toEqual({
            preset,
            group,
            name,
            own: seen[name]!.token,
          });
          expect(seen[name]!.own, name).toBe(EXPECTED[preset][FOLLOWS[name]]);
        }
      }
    });

    test(`${preset} on a container reaches what is inside it and nothing outside`, async ({
      page,
    }) => {
      await fixtures(page);
      await setShape(page, "#shape-container", preset);
      const inside = await radii(page, "#container-samples");
      const outside = await radii(page, "#page-samples");
      for (const name of COMPONENTS) {
        expect(inside[name]!.own, `${name} inside`).toBe(EXPECTED[preset][FOLLOWS[name]]);
        // Outside it is the foundation default: no preset on any ancestor.
        expect(outside[name]!.own, `${name} outside`).toBe(DEFAULT[FOLLOWS[name]]);
      }
    });
  }

  test("a project token on the same element wins over the preset, for that token only", async ({
    page,
  }) => {
    await fixtures(page);
    // A project's own stylesheet, unlayered, as a host writes it.
    await page.addStyleTag({
      content:
        ":root { --ok-radius-badge: 2px; --ok-radius-control: 5px; --ok-radius-check: 1px; --ok-radius-avatar: 4px; --ok-radius-surface: 6px; }",
    });
    for (const preset of PRESETS) {
      await setShape(page, "html", preset);
      const seen = await radii(page, "#page-samples");
      expect(seen["badge"]!.own, `${preset} badge`).toBe("2px");
      expect(seen["button"]!.own, `${preset} button`).toBe("5px");
      expect(seen["input"]!.own, `${preset} input`).toBe("5px");
      expect(seen["checkbox"]!.own, `${preset} checkbox`).toBe("1px");
      expect(seen["avatar"]!.own, `${preset} avatar`).toBe("4px");
      expect(seen["card"]!.own, `${preset} card`).toBe("6px");
    }
    // A token set on <html> does not beat a preset set on a container below it: the nearest
    // element that sets a custom property decides, which is how inheritance works.
    await setShape(page, "#shape-container", "sharp");
    const inside = await radii(page, "#container-samples");
    for (const name of COMPONENTS) expect(inside[name]!.own).toBe("0px");
  });

  test("a project token on the container itself wins over the preset there", async ({ page }) => {
    await fixtures(page);
    await setShape(page, "#shape-container", "pill");
    await page.evaluate(() =>
      document
        .querySelector<HTMLElement>("#shape-container")!
        .style.setProperty("--ok-radius-badge", "2px"),
    );
    const seen = await radii(page, "#container-samples");
    expect(seen["badge"]!.own).toBe("2px");
    expect(seen["button"]!.own).toBe("9999px");
  });

  test("a className radius wins over the preset and over a token", async ({ page }) => {
    await fixtures(page);
    for (const preset of PRESETS) {
      await setShape(page, "html", preset);
      await page.evaluate(() =>
        document.documentElement.style.setProperty("--ok-radius-badge", "2px"),
      );
      const seen = await radii(page, "#page-samples");
      for (const name of COMPONENTS) expect(seen[name]!.classed, `${preset} ${name}`).toBe("3px");
    }
  });
});
