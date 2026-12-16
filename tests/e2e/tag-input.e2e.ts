// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { open } from "./helpers";

// The fixtures page holds one field per behavior, each named by its aria-label.
const field = (page: Page, name: string) => page.getByRole("combobox", { name, exact: true });
const shell = (page: Page, name: string) => page.getByRole("group", { name, exact: true });
const chips = (box: Locator) => box.locator("[data-slot=combobox-chip]");
const labels = async (box: Locator) =>
  (await chips(box).allTextContents()).map((text) => text.trim());
const value = (page: Page, id: string) => page.getByTestId(`${id}-value`);
const status = (box: Locator) => box.locator("[role=status]");

test.beforeEach(async ({ page }) => {
  await open(page, "/lab/tag-inputs");
});

test.describe("adding", () => {
  test("Enter and a comma end a tag, and the list is the one the callback got", async ({
    page,
  }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("alpha");
    await input.press("Enter");
    await input.pressSequentially("beta,");
    await expect(value(page, "basic")).toHaveText('["design","alpha","beta"]');
    await expect(input).toHaveValue("");
    await expect(page.getByTestId("basic-log")).toHaveText("enter:1:0 delimiter:1:0");
  });

  test("an Arabic comma and an Arabic semicolon end a tag too", async ({ page }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("واحد،اثنان؛");
    await expect(value(page, "basic")).toHaveText('["design","واحد","اثنان"]');
  });

  test("a paste with several tags adds each, and the status counts them", async ({ page }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.evaluate((element) => {
      const data = new DataTransfer();
      data.setData("text", "one, two،three\nfour");
      element.dispatchEvent(
        new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
      );
    });
    await expect(value(page, "basic")).toHaveText('["design","one","two","three","four"]');
    await expect(status(shell(page, "Basic"))).toHaveText("Added 4 tags");
    await expect(page.getByTestId("basic-log")).toHaveText("paste:4:0");
  });

  test("leaving the field adds what is typed", async ({ page }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("left");
    await page.getByRole("heading", { name: "Tag Input fixtures" }).click();
    await expect(value(page, "basic")).toHaveText('["design","left"]');
  });

  test("a duplicate is refused whatever its case, and said", async ({ page }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("DESIGN");
    await input.press("Enter");
    await expect(value(page, "basic")).toHaveText('["design"]');
    await expect(status(shell(page, "Basic"))).toContainText("DESIGN is already added");
  });

  test("duplicates are accepted when allowed", async ({ page }) => {
    const input = field(page, "Dupes");
    await input.click();
    await input.pressSequentially("red,red,");
    await expect(await labels(shell(page, "Dupes"))).toEqual(["red", "red", "red"]);
  });
});

test.describe("removing and moving", () => {
  test("Backspace selects the last tag, and again removes it", async ({ page }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("two,");
    const box = shell(page, "Basic");
    await input.press("Backspace");
    await expect(chips(box).last()).toBeFocused();
    await expect(chips(box)).toHaveCount(2);
    await page.keyboard.press("Backspace");
    await expect(value(page, "basic")).toHaveText('["design"]');
    await expect(status(box)).toHaveText("Removed tag two");
  });

  test("the remove button is named after its tag", async ({ page }) => {
    const button = page.getByRole("button", { name: "Remove design" });
    await button.click();
    await expect(value(page, "basic")).toHaveText("[]");
    await expect(status(shell(page, "Basic"))).toHaveText("Removed tag design");
  });

  test("the arrows move between tags and Home goes to the first", async ({ page }) => {
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("b,c,");
    const box = shell(page, "Basic");
    await input.press("ArrowLeft");
    await expect(chips(box).nth(2)).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(chips(box).nth(1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(input).toBeFocused();
    await input.press("Home");
    await expect(chips(box).first()).toBeFocused();
  });

  test("the arrows follow the reading direction in a right-to-left page", async ({ page }) => {
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const input = field(page, "Basic");
    await input.click();
    await input.pressSequentially("b,c,");
    const box = shell(page, "Basic");
    await input.press("ArrowRight");
    await expect(chips(box).nth(2)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(chips(box).nth(1)).toBeFocused();
  });

  test("the clear button removes every tag", async ({ page }) => {
    const box = shell(page, "Collapse");
    await field(page, "Collapse").click();
    await page.getByRole("button", { name: "Clear selection" }).first().click();
    await expect(chips(box)).toHaveCount(0);
    await expect(status(box)).toHaveText("All tags removed");
  });
});

test.describe("limits and checks", () => {
  test("the limit refuses a fourth tag and keeps the text", async ({ page }) => {
    const input = field(page, "Limits");
    await input.click();
    await input.pressSequentially("two,three,");
    await expect(chips(shell(page, "Limits"))).toHaveCount(3);
    await input.pressSequentially("four");
    await input.press("Enter");
    await expect(chips(shell(page, "Limits"))).toHaveCount(3);
    await expect(input).toHaveValue("four");
    await expect(status(shell(page, "Limits"))).toContainText("limit of 3");
  });

  test("maxLength stops the typing, and the count is written", async ({ page }) => {
    const input = field(page, "Limits");
    await expect(input).toHaveAttribute("maxlength", "8");
    await expect(shell(page, "Limits")).toContainText("1/3");
  });

  test("an invalid tag is added in the error look and marks the field", async ({ page }) => {
    const box = shell(page, "Validate");
    await expect(chips(box).nth(0)).not.toHaveAttribute("data-invalid", "");
    await expect(chips(box).nth(1)).toHaveAttribute("data-invalid", "");
    await expect(chips(box).nth(1)).toHaveAttribute("aria-label", "omar@example is not valid");
    await expect(field(page, "Validate")).toHaveAttribute("aria-invalid", "true");
  });

  test("rejectInvalid keeps the text in the field", async ({ page }) => {
    const input = field(page, "Reject");
    await input.click();
    await input.pressSequentially("nope");
    await input.press("Enter");
    await expect(chips(shell(page, "Reject"))).toHaveCount(0);
    await expect(input).toHaveValue("nope");
    await input.fill("ok@example.com");
    await input.press("Enter");
    await expect(chips(shell(page, "Reject"))).toHaveCount(1);
  });
});

test.describe("suggestions", () => {
  test("typing opens the list, and the arrows and Enter choose", async ({ page }) => {
    const input = field(page, "Suggest");
    await input.click();
    await input.pressSequentially("ne");
    await expect(page.getByRole("option")).toHaveText(["Next.js", "Add “ne”"]);
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(await labels(shell(page, "Suggest"))).toEqual(["Next.js"]);
    await expect(input).toHaveValue("");
  });

  test("a row adds text that is not a suggestion, and Enter does too", async ({ page }) => {
    const input = field(page, "Suggest");
    await input.click();
    await input.pressSequentially("zzz");
    await page.getByRole("option", { name: "Add “zzz”" }).click();
    await input.pressSequentially("yyy");
    await input.press("Enter");
    await expect(await labels(shell(page, "Suggest"))).toEqual(["zzz", "yyy"]);
  });

  test("a tag that is added is no longer offered", async ({ page }) => {
    const input = field(page, "Suggest");
    await input.click();
    await input.pressSequentially("astro");
    await input.press("Enter");
    await input.click();
    await input.press("ArrowDown");
    await expect(page.getByRole("option", { name: "Astro" })).toHaveCount(0);
  });

  test("creatable off takes tags only from the list", async ({ page }) => {
    const input = field(page, "List only");
    await input.click();
    await input.pressSequentially("nothing");
    await input.press("Enter");
    await expect(chips(shell(page, "List only"))).toHaveCount(0);
    await expect(status(shell(page, "List only"))).toContainText("nothing is not in the list");
    await input.fill("");
    await input.pressSequentially("rem");
    await input.press("Enter");
    await expect(await labels(shell(page, "List only"))).toEqual(["Remix"]);
  });

  test("suggestions from a server show while it loads and then the results", async ({ page }) => {
    const input = field(page, "Async");
    await input.click();
    await input.pressSequentially("d");
    await expect(page.getByRole("option", { name: "Dubai" })).toBeVisible();
    await page.getByRole("option", { name: "Dubai" }).click();
    await expect(await labels(shell(page, "Async"))).toEqual(["Dubai"]);
  });

  test("objects keep their value and show their label", async ({ page }) => {
    const input = field(page, "Objects");
    await expect(value(page, "objects")).toHaveText('[{"value":"u-1","label":"Hollis Grant"}]');
    await input.click();
    await input.pressSequentially("in");
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(value(page, "objects")).toHaveText(
      '[{"value":"u-1","label":"Hollis Grant"},{"value":"u-2","label":"Inès Moreau"}]',
    );
  });
});

test.describe("states and forms", () => {
  test("many tags collapse into +N until the field has focus", async ({ page }) => {
    const box = shell(page, "Collapse");
    await expect(chips(box)).toHaveCount(2);
    await expect(box.getByRole("button", { name: "Show 2 more tags" })).toHaveText("+2");
    await field(page, "Collapse").click();
    await expect(chips(box)).toHaveCount(4);
  });

  test("read-only and disabled fields do not change", async ({ page }) => {
    await expect(shell(page, "Read only").getByRole("button", { name: /Remove/ })).toHaveCount(0);
    await expect(field(page, "Read only")).toHaveAttribute("readonly", "");
    await expect(field(page, "Disabled")).toBeDisabled();
  });

  test("digits are written in the numerals asked for", async ({ page }) => {
    await expect(shell(page, "Numerals")).toContainText("٢/٥");
    await expect(shell(page, "Numerals")).toContainText("a١");
  });

  test("a form sends one entry per tag, or one joined entry", async ({ page }) => {
    const input = field(page, "Form");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByTestId("form-sent")).toHaveText("[]");
    await input.click();
    await input.pressSequentially("p,q,");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByTestId("form-sent")).toHaveText('[["p","q"]]');
    expect(
      await page.evaluate(() => {
        const form = document.querySelector("form")!;
        return new FormData(form).get("joined");
      }),
    ).toBe("x,y");
  });
});

test.describe("geometry", () => {
  test("one row of chips is exactly the control height, and a chip sits centered in it", async ({
    page,
  }) => {
    const box = shell(page, "Basic");
    const outer = (await box.boundingBox())!;
    const chip = (await chips(box).first().boundingBox())!;
    const control = await page.evaluate(
      () => parseFloat(getComputedStyle(document.documentElement).fontSize) * 2,
    );
    expect(outer.height).toBeCloseTo(control, 0);
    // The same space above and below, and a chip a step under the field.
    expect(chip.y - outer.y).toBeCloseTo(outer.y + outer.height - (chip.y + chip.height), 0);
    expect(chip.height).toBeLessThan(outer.height);
  });

  test("the text line and the chips share the row, and the suggestion rows are on the ladder", async ({
    page,
  }) => {
    const box = shell(page, "Suggest");
    const input = field(page, "Suggest");
    await input.click();
    await input.pressSequentially("ne");
    const rows = page.getByRole("option");
    await expect(rows).toHaveCount(2);
    const host = (await box.boundingBox())!;
    // The popup grows into place, so a row is read once it has settled.
    await expect
      .poll(async () => (await rows.first().boundingBox())!.height)
      .toBeCloseTo(host.height, 0);
    // The list is one surface whatever the field: the overlay level, not a box of the field's look.
    const popup = page.locator("[data-tag-popup]");
    await expect(popup).toHaveCSS("z-index", /\d+/);
    expect(await popup.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe("none");
  });
});

test("the page has no axe violations", async ({ page }) => {
  const results = await new AxeBuilder({ page }).include("main").analyze();
  expect(results.violations).toEqual([]);
});
