// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { contrast, open, over, rect, tid, toRgba } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";

async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/cards");
  await page.evaluate((value) => (document.documentElement.dir = value), dir);
}

// The box of a card after scrolling it into view, so a mouse at its corner is on the page.
const visible = async (page: Page, id: string) => {
  await tid(page, id).scrollIntoViewIfNeeded();
  return rect(tid(page, id));
};
const css = (page: Page, id: string, property: string) =>
  tid(page, id).evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property);

// The primary color as the browser writes it in a box-shadow.
const primary = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.color = "var(--primary)";
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  });

// The tab stops of the page in order, as the test ids of the elements that hold them.
const tabStops = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a[href], button, input, [tabindex]")]
      .filter((el) => el.tabIndex >= 0)
      .map((el) => el.dataset.testid ?? el.localName),
  );

test.describe("card: the box", () => {
  test("the spacing is one property: 24 px by default, 16 px for sm", async ({ page }) => {
    await fixtures(page);
    expect(await css(page, "card-default", "--ok-card-spacing")).toBe("1.5rem");
    expect(await css(page, "card-sm", "--ok-card-spacing")).toBe("1rem");
    expect(await css(page, "card-default", "padding-top")).toBe("24px");
    expect(await css(page, "card-sm", "padding-top")).toBe("16px");
    expect(await css(page, "card-default", "row-gap")).toBe("24px");
    expect(await css(page, "card-sm", "row-gap")).toBe("16px");
    // The parts pad their sides with the same property.
    const card = await rect(tid(page, "card-default"));
    const title = await rect(tid(page, "card-default").getByText("Default", { exact: true }));
    expect(title.left - card.left).toBeCloseTo(24, 0);
  });

  test("no variant has an edge, and muted has a quiet fill", async ({ page }) => {
    await fixtures(page);
    for (const id of ["card-default", "card-muted", "card-link"])
      expect(await css(page, id, "border-top-width"), id).toBe("0px");
    const fill = await toRgba(page, await css(page, "card-muted", "background-color"));
    expect(fill[3]).toBeGreaterThan(0);
    expect(fill[3]).toBeLessThan(255);
  });

  test("every part is optional: a card with text only is a box", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "card-bare")).toBeVisible();
    await expect(tid(page, "card-bare")).toHaveText("Content with no parts");
  });

  test("the title is a div, or a heading of the level the author chooses", async ({ page }) => {
    await fixtures(page);
    for (const [id, tag] of [
      ["title-div", "div"],
      ["title-h2", "h2"],
      ["title-h3", "h3"],
      ["title-h4", "h4"],
    ] as const) {
      expect(await tid(page, id).evaluate((el) => el.localName)).toBe(tag);
    }
    await expect(page.getByRole("heading", { name: "Level three" })).toHaveAttribute(
      "data-slot",
      "card-title",
    );
    // A div is not a heading, so the page's outline is the author's.
    await expect(page.getByRole("heading", { name: "A div" })).toHaveCount(0);
  });
});

test.describe("card: the header action and the footer follow the page direction", () => {
  test("LTR: the title at the left and the action at the right", async ({ page }) => {
    await fixtures(page, "ltr");
    const card = await rect(tid(page, "card-action"));
    const title = await rect(tid(page, "title-action"));
    const action = await rect(tid(page, "action"));
    expect(title.left).toBeLessThan(action.left);
    expect(action.right).toBeCloseTo(card.right - 24, 0);
    expect(title.top).toBeCloseTo(action.top, -1);
    const first = await rect(tid(page, "footer-first"));
    const last = await rect(tid(page, "footer-last"));
    expect(first.left).toBeLessThan(last.left);
    // The footer is a band: it runs to the card's edge, and the header pads from the same edge.
    expect(first.left).toBeCloseTo(card.left + 24, 0);
  });

  test("RTL: the title at the right and the action at the left", async ({ page }) => {
    await fixtures(page, "rtl");
    const card = await rect(tid(page, "card-action"));
    const title = await rect(tid(page, "title-action"));
    const action = await rect(tid(page, "action"));
    expect(title.right).toBeGreaterThan(action.right);
    expect(action.left).toBeCloseTo(card.left + 24, 0);
    expect(title.right).toBeCloseTo(card.right - 24, 0);
    const first = await rect(tid(page, "footer-first"));
    const last = await rect(tid(page, "footer-last"));
    expect(first.left).toBeGreaterThan(last.left);
    expect(first.right).toBeCloseTo(card.right - 24, 0);
  });

  test("a header with no action keeps one column", async ({ page }) => {
    await fixtures(page);
    const columns = await tid(page, "card-default")
      .locator("[data-slot=card-header]")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(1);
  });

  test("the badge ring of an avatar in a card is the color of the card", async ({ page }) => {
    await fixtures(page, "ltr", "dark");
    const [ring, card] = await tid(page, "card-dot").evaluate((el) => [
      getComputedStyle(el).boxShadow,
      getComputedStyle(el.closest("[data-slot=card]")!).backgroundColor,
    ]);
    expect(ring).toContain(card);
  });
});

test.describe("card: interactive", () => {
  test("adds no tab stop and never takes focus: only the control inside is one", async ({
    page,
  }) => {
    await fixtures(page);
    const stops = await tabStops(page);
    expect(stops).toContain("link");
    expect(stops).toContain("stretched");
    for (const id of ["card-link", "card-button", "card-text-only", "card-static", "card-selected"])
      expect(stops, id).not.toContain(id);
    expect(await tid(page, "card-link").getAttribute("tabindex")).toBeNull();
    expect(await tid(page, "card-text-only").getAttribute("tabindex")).toBeNull();
    expect(await tid(page, "card-text-only").getAttribute("role")).toBeNull();
    // Calling focus() on the card does nothing.
    await tid(page, "card-text-only").evaluate((el) => el.focus());
    expect(await page.evaluate(() => document.activeElement?.localName)).toBe("body");
    // A tab walks from the link to the button, and nowhere else.
    await tid(page, "link").focus();
    await page.keyboard.press("Tab");
    await expect(tid(page, "stretched")).toBeFocused();
  });

  test("the control stretched over the card is the whole target", async ({ page }) => {
    await fixtures(page);
    const card = await visible(page, "card-link");
    // A point at the far corner of the card, far from the link text.
    await page.mouse.click(card.right - 6, card.bottom - 6);
    await expect.poll(() => page.evaluate(() => location.hash)).toBe("#profile");

    const button = await visible(page, "card-button");
    await page.mouse.click(button.right - 6, button.bottom - 6);
    await expect(tid(page, "clicks")).toHaveText("1");
  });

  // The card is raised by `shadow-md` and stays there: hover is a quiet wash over its fill, and the
  // press a deeper one, so a card never rises a rung.
  test("hover: a wash over the fill, the shadow stays, and nothing for a card that is not interactive", async ({
    page,
  }) => {
    await fixtures(page);
    const rest = {
      wash: await css(page, "card-link", "background-image"),
      shadow: await css(page, "card-link", "box-shadow"),
    };
    expect(rest.wash).toBe("none");
    await tid(page, "card-link").hover();
    await expect.poll(() => css(page, "card-link", "background-image")).not.toBe(rest.wash);
    expect(await css(page, "card-link", "box-shadow")).toBe(rest.shadow);
    const still = {
      wash: await css(page, "card-static", "background-image"),
      shadow: await css(page, "card-static", "box-shadow"),
    };
    await tid(page, "card-static").hover();
    await page.waitForTimeout(400);
    expect(await css(page, "card-static", "background-image")).toBe(still.wash);
    expect(await css(page, "card-static", "box-shadow")).toBe(still.shadow);
  });

  // The card follows `--ok-dur-hover`, 150 ms.
  test("the colors change over 150 ms", async ({ page }) => {
    await fixtures(page);
    await expect(tid(page, "card-link")).toHaveCSS("transition-duration", "0.15s");
    expect(await css(page, "card-link", "transition-property")).toContain("background-color");
    expect(await css(page, "card-link", "transition-property")).toContain("box-shadow");
  });

  test("press: the card scales to the surface value, and not under reduced motion", async ({
    page,
  }) => {
    await fixtures(page);
    const box = await visible(page, "card-link");
    await page.mouse.move(box.right - 6, box.bottom - 6);
    await page.mouse.down();
    await expect
      .poll(async () => (await css(page, "card-link", "transform")).replace(/\s/g, ""))
      .toMatch(/^matrix\(0\.985,0,0,0\.985,/);
    await page.mouse.up();
    await expect.poll(() => css(page, "card-link", "transform")).toBe("none");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.mouse.move(box.right - 6, box.bottom - 6);
    await page.mouse.down();
    await page.waitForTimeout(300);
    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(
      await css(page, "card-link", "transform"),
    );
    expect(await css(page, "card-link", "transition-property")).toBe("none");
    await page.mouse.up();
  });

  test("the ring: shown on the card for keyboard focus inside it, and not for a pointer", async ({
    page,
  }) => {
    await fixtures(page);
    expect(await css(page, "card-link", "outline-style")).toBe("none");
    await tid(page, "link").focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(tid(page, "link")).toBeFocused();
    await expect(tid(page, "card-link")).toHaveCSS("outline-style", "solid");
    // The mark of the soft look (#40): 1px, 2px off the card, in the ring color, which holds 3:1 against
    // the page and against the card itself.
    await expect(tid(page, "card-link")).toHaveCSS("outline-width", "1px");
    await expect(tid(page, "card-link")).toHaveCSS("outline-offset", "2px");
    const mark = await toRgba(page, await css(page, "card-link", "outline-color"));
    for (const surface of ["--background", "--card"]) {
      const ground = await toRgba(page, await css(page, "card-link", surface));
      expect(
        contrast(over(mark, ground), ground),
        `the mark against ${surface}`,
      ).toBeGreaterThanOrEqual(3);
    }
    // A card that is not interactive never draws it.
    await tid(page, "card-static").evaluate((el) => el.scrollIntoView());
    expect(await css(page, "card-static", "outline-style")).toBe("none");

    // A click moves focus without :focus-visible, so no ring.
    await page.mouse.click(5, 5);
    const box = await rect(tid(page, "card-button"));
    await page.mouse.click(box.right - 6, box.bottom - 6);
    await expect(tid(page, "stretched")).toBeFocused();
    expect(await css(page, "card-button", "outline-style")).toBe("none");
  });
});

test.describe("card: selected", () => {
  test("selected is a primary ring, and nothing is announced", async ({ page }) => {
    await fixtures(page);
    expect(await css(page, "card-selected", "box-shadow")).toContain(await primary(page));
    expect(await css(page, "card-unselected", "box-shadow")).not.toContain(await primary(page));
    expect(await css(page, "card-unselected", "box-shadow")).not.toBe(
      await css(page, "card-selected", "box-shadow"),
    );
    expect(await css(page, "card-selected", "border-top-width")).toBe("0px");
    // Visual only: not one ARIA attribute on the card.
    const attributes = await tid(page, "card-selected").evaluate((el) =>
      el.getAttributeNames().filter((name) => name.startsWith("aria-") || name === "role"),
    );
    expect(attributes).toEqual([]);
    await expect(tid(page, "card-selected")).toHaveAttribute("data-selected", "");
    await expect(tid(page, "card-unselected")).not.toHaveAttribute("data-selected", /.*/);
  });

  test("a hovered selected card keeps its primary ring", async ({ page }) => {
    await fixtures(page);
    const before = await css(page, "card-selected-interactive", "box-shadow");
    await tid(page, "card-selected-interactive").hover();
    await page.waitForTimeout(400);
    expect(await css(page, "card-selected-interactive", "box-shadow")).toBe(before);
  });
});

test.describe("card: the choice card", () => {
  const checked = (page: Page, id: string) => tid(page, id).getAttribute("aria-checked");

  test("a checkbox in a Field: the card follows data-checked, and the whole card is the target", async ({
    page,
  }) => {
    await fixtures(page);
    const control = tid(page, "choice-checkbox-control");
    const rest = await css(page, "choice-checkbox", "box-shadow");
    expect(await checked(page, "choice-checkbox-control")).toBe("false");

    // A press at the far corner of the card, nowhere near the box, toggles it.
    const box = await visible(page, "choice-checkbox");
    await page.mouse.click(box.right - 8, box.bottom - 8);
    await expect(control).toHaveAttribute("data-checked", "");
    expect(await checked(page, "choice-checkbox-control")).toBe("true");
    await expect.poll(() => css(page, "choice-checkbox", "box-shadow")).not.toBe(rest);
    await expect
      .poll(() => css(page, "choice-checkbox", "box-shadow"))
      .toContain(await primary(page));

    // The label is the name, and the keyboard toggles it back.
    await expect(page.getByRole("checkbox", { name: "Product updates" })).toBeChecked();
    await control.focus();
    await page.keyboard.press("Space");
    await expect(control).not.toHaveAttribute("data-checked", /.*/);
    await expect.poll(() => css(page, "choice-checkbox", "box-shadow")).toBe(rest);
  });

  test("the press does not shrink the target away from the pointer", async ({ page }) => {
    await fixtures(page);
    const box = await visible(page, "choice-checkbox");
    await page.mouse.move(box.right - 8, box.bottom - 8);
    await page.mouse.down();
    await page.waitForTimeout(250);
    // The checkbox itself does not scale, so its overlay still covers the card.
    expect(await css(page, "choice-checkbox-control", "transform")).toBe("none");
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest("[data-slot=checkbox]") !== null,
      [box.right - 8, box.bottom - 8],
    );
    expect(hit).toBe(true);
    await page.mouse.up();
    await expect(tid(page, "choice-checkbox-control")).toHaveAttribute("data-checked", "");
  });

  test("one announcement: one checkbox, named by its label, and nothing else says the state", async ({
    page,
  }) => {
    await fixtures(page);
    await tid(page, "choice-checkbox-control").click();
    await expect(page.getByRole("checkbox", { name: "Product updates" })).toBeChecked();
    // Nothing but the control carries a state, and the card has no live region.
    const states = await tid(page, "choice-checkbox").evaluate((card) =>
      [
        ...card.querySelectorAll(
          "[aria-checked],[aria-selected],[aria-pressed],[role=status],[aria-live]",
        ),
      ].map((el) => el.getAttribute("data-slot")),
    );
    expect(states).toEqual(["checkbox"]);
    expect(
      await tid(page, "choice-checkbox").evaluate((el) =>
        el.getAttributeNames().filter((name) => name.startsWith("aria-")),
      ),
    ).toEqual([]);
    await expect(tid(page, "choice-checkbox")).toMatchAriaSnapshot(`
      - checkbox "Product updates" [checked]
      - text: Product updates
      - paragraph: News about new releases.
    `);
  });

  test("a radio group: one choice, one tab stop, and the card of the chosen item is selected", async ({
    page,
  }) => {
    await fixtures(page);
    const edge = (id: string) => css(page, id, "box-shadow");
    expect(await checked(page, "choice-pro-control")).toBe("true");
    expect(await edge("choice-pro")).not.toBe(await edge("choice-free"));
    expect(await edge("choice-free")).toBe(await edge("choice-team"));

    const free = await visible(page, "choice-free");
    await page.mouse.click(free.right - 8, free.bottom - 8);
    await expect.poll(() => checked(page, "choice-free-control")).toBe("true");
    expect(await checked(page, "choice-pro-control")).toBe("false");
    // The rings move over 150 ms: wait for them to settle.
    await expect.poll(() => edge("choice-pro")).toBe(await edge("choice-team"));
    expect(await edge("choice-free")).not.toBe(await edge("choice-team"));
    await expect(page.getByRole("radio", { name: /^free/ })).toBeChecked();
    expect(await page.getByRole("radio", { checked: true }).count()).toBe(1);

    // Arrow keys move the choice inside the group.
    await tid(page, "choice-free-control").focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => checked(page, "choice-pro-control")).toBe("true");
    expect(await tabStops(page)).toEqual(expect.arrayContaining(["choice-pro-control"]));
  });

  test("RTL: the control is at the right, and the whole card is still the target", async ({
    page,
  }) => {
    await fixtures(page, "rtl");
    const card = await visible(page, "choice-checkbox");
    const control = await rect(tid(page, "choice-checkbox-control"));
    expect(control.right).toBeGreaterThan(card.right - 40);
    await page.mouse.click(card.left + 8, card.bottom - 8);
    await expect(tid(page, "choice-checkbox-control")).toHaveAttribute("data-checked", "");
  });
});

test.describe("card: accessibility", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const dir of ["ltr", "rtl"] as const) {
      test(`axe finds nothing on the fixtures (${theme}, ${dir})`, async ({ page }) => {
        await fixtures(page, dir, theme);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
});
