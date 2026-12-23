// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

import { registryEndpoints } from "../support/registry";
import { CLEAR_CLIPBOARD_PERMISSIONS, open, openSettings } from "./helpers";

const header = (page: Page) => page.getByRole("banner");
const cliPanel = (page: Page) => page.getByRole("group", { name: /^(CLI|سطر الأوامر)$/ });
const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

// The hero shows the command it copies, on one line, at every width and in both directions.
test.describe("home install command", () => {
  const command = "bunx --bun shadcn@latest init https://ui.omqkhafi.dev/init";
  for (const [locale, label, copy] of [
    ["en", "Install command", /^Copy$/],
    ["ar", "أمر التثبيت", /^نسخ$/],
  ] as const) {
    for (const width of [1440, 390]) {
      test(`${locale} at ${width}: one line, Copy beside it, and it copies what it shows`, async ({
        page,
        context,
      }) => {
        await context.grantPermissions(CLEAR_CLIPBOARD_PERMISSIONS);
        await page.setViewportSize({ width, height: 844 });
        await open(page, `/${locale}`);
        const box = page.getByRole("group", { name: label, exact: true });
        await expect(box).toHaveText(command);
        const button = page.locator(".hero-cli").getByRole("button", { name: copy });
        const [text, chip] = [(await box.boundingBox())!, (await button.boundingBox())!];
        expect(text.height).toBeLessThan(50);
        // One block: the command and the actions under it have the same two edges.
        const [cli, actions] = [
          (await page.locator(".hero-cli").boundingBox())!,
          (await page.locator(".hero-actions").boundingBox())!,
        ];
        expect(Math.abs(cli.x - actions.x)).toBeLessThan(1);
        expect(Math.abs(cli.width - actions.width)).toBeLessThan(1);
        expect(chip.x).toBeGreaterThanOrEqual(text.x + text.width);
        expect(chip.y).toBeGreaterThanOrEqual(text.y);
        expect(chip.y + chip.height).toBeLessThanOrEqual(text.y + text.height);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await button.click();
        await expect.poll(() => clipboard(page)).toBe(command);
      });
    }
  }

  test("a command wider than its box fades at the hidden edge and scrolls by keyboard", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/en");
    const box = page.getByRole("group", { name: "Install command", exact: true });
    await expect(box).toHaveAttribute("data-fade-end", "");
    await expect(box).not.toHaveAttribute("data-fade-start");
    await box.focus();
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowRight");
    await expect(box).toHaveAttribute("data-fade-start", "");
  });
});

test.describe("language", () => {
  test("the docs live under /docs, the header links to them, and the old addresses redirect", async ({
    page,
    request,
  }) => {
    const moved: [string, string][] = [
      ["/en/components/button", "/en/docs/components/button"],
      ["/ar/installation", "/ar/docs/installation"],
      ["/en/themes", "/en/docs/themes"],
      ["/en/docs/components/confirm-morph", "/en/docs/components/button/confirm"],
      ["/en/docs/components/textarea/trigger-menu", "/en/docs/components/textarea#triggers"],
      ["/en/docs/components/textarea/triggers", "/en/docs/components/textarea#triggers"],
      ["/en/docs/components/tag-input", "/en/docs/components/input/tag-input"],
      ["/ar/docs/components/tag-input", "/ar/docs/components/input/tag-input"],
      ["/en/components/tag-input.md", "/en/docs/components/input/tag-input.md"],
      ["/en/docs/components/select/morph-select", "/en/docs/components/select#morph"],
      ["/ar/docs/components/select/morph-select", "/ar/docs/components/select#morph"],
      ["/en/components/select/morph-select.md", "/en/docs/components/select.md"],
      ["/ar/docs/components/textarea/mention-input", "/ar/docs/components/textarea#triggers"],
      ["/en/components/textarea/trigger-menu.md", "/en/docs/components/textarea.md"],
      ["/en/foundation/motion", "/en/docs/foundation/interaction"],
      ["/en/docs/foundation/motion", "/en/docs/foundation/interaction"],
      ["/en/docs/foundation/micro-interactions", "/en/docs/foundation/interaction#reactions"],
      ["/en/docs/foundation/morph", "/en/docs/foundation/interaction#morph"],
      ["/ar/docs/foundation/morph.md", "/ar/docs/foundation/interaction.md"],
      // The Corrections page is gone: every address it had answers with the docs home.
      ["/en/corrections", "/en/docs"],
      ["/ar/docs/corrections", "/ar/docs"],
      ["/en/docs/corrections.md", "/en/docs.md"],
      ["/en/components/button.md", "/en/docs/components/button.md"],
      ["/en/installation.md", "/en/docs/installation.md"],
    ];
    for (const [from, to] of moved) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect([response.status(), response.headers().location], from).toEqual([308, to]);
    }
    await open(page, "/en");
    const nav = header(page).getByRole("navigation", { name: "Main" });
    // Docs is a link to the docs; Components is the item that opens a panel.
    await nav.getByRole("link", { name: "Docs" }).click();
    await expect(page).toHaveURL(/\/en\/docs$/);
    await expect(page.getByRole("heading", { level: 1, name: "Documentation" })).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: "Components" })).toHaveAttribute(
      "href",
      "/en/docs/components",
    );
  });

  test("/ goes to /en, or to /ar when Arabic is clearly preferred", async ({ request }) => {
    const en = await request.get("/", {
      maxRedirects: 0,
      headers: { "Accept-Language": "en-US,en;q=0.9" },
    });
    expect(en.headers().location).toMatch(/\/en$/);
    const ar = await request.get("/", {
      maxRedirects: 0,
      headers: { "Accept-Language": "ar,en;q=0.5" },
    });
    expect(ar.headers().location).toMatch(/\/ar$/);
    const none = await request.get("/", { maxRedirects: 0 });
    expect(none.headers().location).toMatch(/\/en$/);
  });

  test("each page sets lang and dir from its locale", async ({ page }) => {
    await open(page, "/en/docs/installation");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await open(page, "/ar/docs/installation");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("the language switch changes lang and dir and keeps the page", async ({ page }) => {
    await open(page, "/en/docs/components/icon");
    await header(page).getByRole("link", { name: "العربية" }).click();
    await expect(page).toHaveURL(/\/ar\/docs\/components\/icon$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await header(page).getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/docs\/components\/icon$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
});

test.describe("theme", () => {
  test("the toggle switches, persists across reload and does not flash", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await open(page, "/en");
    const html = page.locator("html");
    // The button is named for what a press gives, so its name says which theme is on.
    const toDark = header(page).getByRole("button", { name: "Dark theme" });
    const toLight = header(page).getByRole("button", { name: "Light theme" });
    await toDark.click();
    await expect(html).toHaveClass(/dark/);
    await expect(toLight).toBeVisible();
    await page.reload();
    // The class is set by the inline script before first paint, so it is there at once.
    expect(await html.evaluate((el) => el.classList.contains("dark"))).toBe(true);
    await toLight.click();
    await page.reload();
    await expect(html).not.toHaveClass(/dark/);
  });

  test("without a choice the system preference applies", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, "/ar");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(header(page).getByRole("button", { name: "السمة الفاتحة" })).toBeVisible();
  });
});

test.describe("layout", () => {
  test("the sidebar marks the current page, and has no planned entries while none are planned", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/icon");
    const nav = page.getByRole("navigation", { name: "Documentation" });
    // Button has an Icon page and Foundation an Icons page, so the link is found by its address.
    await expect(nav.locator('a[href="/en/docs/components/icon"]')).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(nav.getByRole("link", { name: "Installation" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
    // The list of planned components is empty, so nothing is marked as coming: Tooltip is a link.
    // Chart utilities has a Tooltip page too, so the component's link is found by its address.
    await expect(nav.locator('[aria-disabled="true"]')).toHaveCount(0);
    await expect(nav.getByText("Soon")).toHaveCount(0);
    await expect(nav.locator('a[href="/en/docs/components/tooltip"]')).toBeVisible();
    await expect(nav.getByRole("link", { name: /^Button/ })).toBeVisible();
  });

  test("a reload keeps the open page in view in the sidebar, before and after hydration", async ({
    page,
  }) => {
    await page.goto("/en/docs/components/sunburst-chart");
    const column = page.locator(".docs-sidebar-scroll");
    const current = column.locator("[aria-current=page]");
    await expect(current).toBeInViewport();
    // The reader scrolled away from the open page, then reloaded.
    await column.evaluate((element) => element.scrollTo(0, 0));
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(current).toBeInViewport();
    await page.waitForLoadState("load");
    await expect(current).toBeInViewport();
  });

  test("a sidebar group collapses and opens again", async ({ page }) => {
    await open(page, "/en/docs/installation");
    const nav = page.getByRole("navigation", { name: "Documentation" });
    const summary = nav.getByText("Introduction", { exact: true });
    await expect(nav.getByRole("link", { name: "Foundation" })).toBeVisible();
    await summary.click();
    await expect(nav.getByRole("link", { name: "Foundation" })).toBeHidden();
    await summary.click();
    await expect(nav.getByRole("link", { name: "Foundation" })).toBeVisible();
  });

  test("on this page lists the headings and follows the reading position", async ({ page }) => {
    await open(page, "/en/docs/foundation");
    const toc = page.getByRole("navigation", { name: "On this page" });
    for (const name of ["Main objects", "Theming", "Start here", "Install", "FAQ"]) {
      await expect(toc.getByRole("link", { name, exact: true })).toBeVisible();
    }
    await page.evaluate(() => document.getElementById("faq")?.scrollIntoView());
    await expect(toc.getByRole("link", { name: "FAQ", exact: true })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await toc.getByRole("link", { name: "Theming", exact: true }).click();
    await expect(page).toHaveURL(/#theming$/);
  });

  test("the Foundation page is a hub: every page below it is one card away", async ({ page }) => {
    await open(page, "/en/docs/foundation");
    const cards = page.locator("article ul.related-cards a.related-card");
    // The unit test in site.test.ts holds the hub to the page list; this is the count it has now
    // (the page's own text says nine).
    await expect(cards).toHaveCount(9);
    await cards.filter({ hasText: "Shape" }).first().click();
    await expect(page).toHaveURL(/\/en\/docs\/foundation\/shape$/);
  });

  test("the page ends with previous and next links in sidebar order, and an edit link", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/icon");
    const pager = page.getByRole("navigation", { name: "Pages" });
    await expect(pager.getByRole("link", { name: /Previous\s*Avatar/ })).toBeVisible();
    await expect(pager.getByRole("link", { name: /Next\s*Code/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Edit on GitHub" })).toHaveAttribute(
      "href",
      /\/edit\/main\/content\/en\/docs\/components\/icon\.mdx$/,
    );
  });

  test("the main content uses the width on a wide screen, in both directions", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const locale of ["en", "ar"]) {
      await open(page, `/${locale}/docs/foundation`);
      const box = await page.locator("article").boundingBox();
      const sidebar = await page
        .getByRole("navigation", { name: /^(Documentation|التوثيق)$/ })
        .boundingBox();
      const toc = await page
        .getByRole("navigation", { name: /On this page|في هذه الصفحة/ })
        .boundingBox();
      expect(box && sidebar && toc).toBeTruthy();
      // Three columns: neither rail is squeezed out and the article sits between them.
      const edges = [box!.x, sidebar!.x, toc!.x].sort((a, b) => a - b);
      expect(edges[1]).toBe(box!.x);
      expect(box!.width).toBeGreaterThan(600);
    }
  });
});

test.describe("search", () => {
  const name = "Search the documentation";

  test("Ctrl+K opens the palette, arrows and Enter open a result, focus returns on close", async ({
    page,
  }) => {
    await open(page, "/en/docs/installation");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox");
    await expect(input).toBeFocused();
    await input.fill("control sizes");
    const options = dialog.getByRole("option");
    // The page, and the heading that matched under it, with the match marked.
    await expect(options.first()).toContainText("Shape and size");
    await expect(options.first()).toContainText("Control sizes");
    await expect(options.first().locator("mark").first()).toHaveText("Control");
    await expect(options.first()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/en\/docs\/foundation\/shape#sizes$/);
    await expect(dialog).toBeHidden();
  });

  test("with nothing typed it suggests pages and sections instead of an arbitrary list", async ({
    page,
  }) => {
    await open(page, "/en/docs/installation");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog.getByRole("combobox")).toBeFocused();
    await expect(dialog.getByRole("group", { name: "Suggested" })).toBeVisible();
    await expect(dialog.getByRole("group", { name: "Sections" })).toBeVisible();
    const suggested = dialog.getByRole("group", { name: "Suggested" }).getByRole("option");
    await expect(suggested).toHaveText([/^Installation/, /^Components/, /^Create/, /^Icons/]);
    // Pages opened from the palette are listed first the next time.
    await suggested.nth(1).click();
    await expect(page).toHaveURL(/\/en\/docs\/components$/);
    await page.keyboard.press("Control+k");
    await expect(dialog.getByRole("group", { name: "Recent" }).getByRole("option")).toHaveText([
      /^Components/,
    ]);
  });

  test("a slash opens it too, a text field keeps its slash, and Ctrl+K closes it again", async ({
    page,
  }) => {
    await open(page, "/en/docs/installation");
    const dialog = page.getByRole("dialog", { name });
    await page.keyboard.press("/");
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox");
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("");
    await page.keyboard.type("a/b");
    await expect(input).toHaveValue("a/b");
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeHidden();
    // Neither key reaches the page's own field.
    // The sidebar filter is a search field (role searchbox), not a plain textbox.
    await page.getByRole("searchbox", { name: "Filter the pages" }).focus();
    await page.keyboard.press("/");
    await expect(dialog).toBeHidden();
  });

  test("the keys are drawn in the footer, and the browser's own use of Ctrl+K is held back", async ({
    page,
  }) => {
    await open(page, "/en/docs/installation");
    // Registered after the page's own listeners (which run first), so it reads what they decided.
    // Pressing Control+K sends the Control keydown first, so it waits for the K itself.
    await page.evaluate(() => {
      (window as unknown as { keyHeld: Promise<boolean> }).keyHeld = new Promise((resolve) => {
        const read = (event: KeyboardEvent) => {
          if (event.key.toLowerCase() !== "k") return;
          removeEventListener("keydown", read);
          resolve(event.defaultPrevented);
        };
        addEventListener("keydown", read);
      });
    });
    await page.keyboard.press("Control+k");
    expect(
      await page.evaluate(() => (window as unknown as { keyHeld: Promise<boolean> }).keyHeld),
    ).toBe(true);
    const dialog = page.getByRole("dialog", { name });
    const footer = dialog.locator('[data-slot="command-footer"]');
    await expect(footer).toContainText("Move");
    await expect(footer).toContainText("Open");
    await expect(footer).toContainText("Close");
    await expect(footer.locator("kbd").first()).toBeVisible();
    // The Escape cap is the close control, named for a screen reader.
    await footer.getByRole("button", { name: "Close search" }).click();
    await expect(dialog).toBeHidden();
  });

  test("the header button shows the keys while its name is open, opens it, and Escape returns focus", async ({
    page,
  }) => {
    await open(page, "/en/docs/components");
    const button = header(page).getByRole("button", { name: "Search", exact: true });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute("aria-keyshortcuts", /K/i);
    await button.focus();
    await expect(button.locator("kbd").first()).toBeVisible();
    await button.click();
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("it searches the current locale only, and says so when nothing matches", async ({
    page,
  }) => {
    await open(page, "/ar");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "البحث في التوثيق" });
    await expect(dialog).toHaveCSS("direction", "rtl");
    await dialog.getByRole("combobox").fill("الأيقونة");
    await expect(dialog.getByRole("option").first()).toContainText("الأيقونة");
    await expect(dialog.getByRole("group", { name: "المكوّنات" })).toBeVisible();
    // Typed without the hamza it finds the same pages.
    await dialog.getByRole("combobox").fill("الايقونة");
    await expect(dialog.getByRole("option").first()).toContainText("الأيقونة");
    await dialog.getByRole("combobox").fill("shape");
    await expect(dialog.getByRole("option")).toHaveCount(0);
    await expect(dialog.getByRole("status").filter({ hasText: "لا نتائج" })).toBeVisible();
  });
});

test.describe("install block", () => {
  test.use({ permissions: [...CLEAR_CLIPBOARD_PERMISSIONS] });

  test("package-manager tabs switch the command and copy puts it on the clipboard", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/icon");
    const panel = cliPanel(page);
    const managers = panel.getByRole("radiogroup", { name: "Package manager" });
    const block = panel.locator('[data-slot="code"]');
    await expect(block).toContainText("bunx --bun shadcn@latest add @okui/icon");
    for (const [name, command] of [
      ["npm", "npx shadcn@latest add @okui/icon"],
      ["pnpm", "pnpm dlx shadcn@latest add @okui/icon"],
      ["yarn", "yarn dlx shadcn@latest add @okui/icon"],
      ["bun", "bunx --bun shadcn@latest add @okui/icon"],
    ] as const) {
      await managers.getByRole("radio", { name, exact: true }).click();
      await expect(managers.getByRole("radio", { name, exact: true })).toBeChecked();
      await expect(block).toContainText(command);
    }
    await managers.getByRole("radio", { name: "pnpm", exact: true }).click();
    await block.getByRole("button", { name: "Copy code" }).click();
    expect(await clipboard(page)).toBe("pnpm dlx shadcn@latest add @okui/icon");
  });

  test("arrow keys move between package managers, following the reading direction", async ({
    page,
  }) => {
    await open(page, "/ar/docs/components/icon");
    const managers = cliPanel(page).getByRole("radiogroup", { name: "مدير الحزم" });
    await managers.getByRole("radio", { name: "bun", exact: true }).focus();
    // In Arabic the visual right is the start, so ArrowLeft moves forward.
    await page.keyboard.press("ArrowLeft");
    const npm = managers.getByRole("radio", { name: "npm", exact: true });
    await expect(npm).toBeFocused();
    await expect(npm).toBeChecked();
  });

  test("Manual lists the files from the registry and copies them all", async ({ page }) => {
    await open(page, "/en/docs/components/icon");
    await page.getByRole("radio", { name: "Manual", exact: true }).click();
    const panel = page.getByRole("group", { name: "Manual", exact: true });
    for (const target of [
      "lib/okui/messages.ts",
      "hooks/okui/use-messages.tsx",
      "components/okui/icon.tsx",
      "lib/okui/icon-render.ts",
    ]) {
      await expect(panel.getByRole("cell", { name: target, exact: true })).toBeVisible();
    }
    // Neither item needs a package, so there is no command to add one.
    await expect(panel.getByRole("radio", { name: "bun" })).toHaveCount(0);
    await panel.getByRole("button", { name: "Copy all files" }).click();
    await expect.poll(() => clipboard(page)).toContain("// components/okui/icon.tsx");
    expect(await clipboard(page)).toContain("// lib/okui/messages.ts");
  });

  test("Copy page puts the page as Markdown on the clipboard", async ({ page }) => {
    await open(page, "/en/docs/components/icon");
    await page.getByRole("button", { name: "Copy page" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Page copied" })).toHaveCount(1);
    const text = await clipboard(page);
    expect(text.startsWith("# Icon")).toBe(true);
    expect(text).toContain("## API reference");
    expect(text).not.toMatch(/<(PropsTable|InstallBlock|ComponentPreview)/);
  });
});

test.describe("preview stage", () => {
  test("the settings sheet changes the stage only, and Reset puts it back", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await open(page, "/en/docs/foundation");
    const preview = page.getByTestId("preview");
    // The examples carry no controls of their own any more.
    await expect(page.locator(".stage-controls")).toHaveCount(0);
    const sheet = await openSettings(page);
    const reset = sheet.getByRole("button", { name: "Reset", exact: true });
    await expect(preview).toHaveAttribute("dir", "ltr");
    await expect(reset).toBeDisabled();
    await sheet.getByRole("radio", { name: "RTL" }).check();
    await sheet.getByRole("radio", { name: "Dark" }).check();
    await sheet.getByRole("radio", { name: "Max", exact: true }).check();
    await expect(preview).toHaveCSS("--ok-radius", "1.5rem");
    await expect(preview).toHaveAttribute("dir", "rtl");
    await expect(preview).toHaveAttribute("data-ok-shape", "rounded");
    await expect(preview).toHaveClass(/dark/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect(page.locator("html")).not.toHaveAttribute("data-ok-shape", /.*/);
    // The stage really is dark inside a light page.
    const [stageBg, pageBg] = await Promise.all([
      preview.evaluate((el) => getComputedStyle(el).backgroundColor),
      page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor),
    ]);
    expect(stageBg).not.toBe(pageBg);
    // The choice is kept for the next page.
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    // A new page load of the same page (it has one example) reads the stored choice back.
    await open(page, "/en/docs/foundation");
    await expect(preview).toHaveCSS("--ok-radius", "1.5rem");
    const again = await openSettings(page);
    await again.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(preview).toHaveAttribute("data-ok-shape", "rounded");
    await expect(preview).not.toHaveCSS("--ok-radius", "1.5rem");
    // Color mode and direction are not part of the look, so Reset leaves them as they are.
    await expect(preview).toHaveClass(/dark/);
    await expect(preview).toHaveAttribute("dir", "rtl");
  });

  test("reload shows only when there is something to reset, and expand opens full screen", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/switch");
    const stage = page.locator(".stage").first();
    const reload = stage.getByRole("button", { name: "Reload example" });
    // A still example has nothing to reload; once it changes, the button appears and resets it.
    await page.waitForTimeout(900);
    await expect(reload).toHaveCount(0);
    await stage.getByTestId("preview").getByRole("switch").first().click();
    await expect(reload).toBeVisible();
    await reload.click();
    await expect(reload).toHaveCount(0);

    // An endless animation is reloadable from the start.
    await open(page, "/en/docs/components/loader");
    await expect(
      page.locator(".stage").first().getByRole("button", { name: "Reload example" }),
    ).toBeVisible();

    await open(page, "/en/docs/components/switch");
    const first = page.locator(".stage").first();
    await first.getByRole("button", { name: "Open example full screen" }).click();
    const full = page.getByRole("dialog", { name: "Open example full screen" });
    await expect(full).toBeVisible();
    await expect(full.locator(".stage-canvas")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(full).toBeHidden();
  });

  test("a light stage stays light inside a dark page", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    // The Foundation page has one example, so the stage is one element.
    await open(page, "/en/docs/foundation");
    const preview = page.getByTestId("preview");
    const sheet = await openSettings(page);
    await sheet.getByRole("radio", { name: "Light" }).check();
    await expect(preview).toHaveClass(/light/);
    const [stageBg, pageBg] = await Promise.all([
      preview.evaluate((el) => getComputedStyle(el).backgroundColor),
      page.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor),
    ]);
    expect(stageBg).not.toBe(pageBg);
  });

  test("the code panel shows the example file, and long code expands", async ({ page }) => {
    await open(page, "/en/docs/foundation");
    const code = page.getByRole("group", { name: /^Code: / });
    await expect(code).toContainText("export default function FoundationOverviewExample");
    const toggle = code.getByRole("button", { name: /^Show all \d+ lines$/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(code.getByRole("button", { name: "Show fewer lines" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  test("code stays left-to-right on an Arabic page", async ({ page }) => {
    await open(page, "/ar/docs/components/icon");
    const block = page.locator('[data-slot="code-source"]').first();
    await expect(block).toHaveAttribute("dir", "ltr");
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 800 } });

  test("the menu works with the keyboard", async ({ page }) => {
    await open(page, "/en/docs/components");
    const menu = header(page).getByRole("button", { name: "Menu" });
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeHidden();
    await menu.focus();
    await page.keyboard.press("Enter");
    await expect(drawer).toBeVisible();
    // Focus moves into the drawer and stays there.
    await page.keyboard.press("Tab");
    expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
    await page.keyboard.press("Enter");
    // Button has an Icon page and Foundation an Icons page, so the link is found by its address.
    await drawer.locator('a[href="/en/docs/components/icon"]').click();
    await expect(page).toHaveURL(/\/en\/docs\/components\/icon$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("no horizontal scroll on the widest pages", async ({ page }) => {
    for (const url of ["/en", "/ar", "/en/docs/foundation", "/ar/docs/components/icon"]) {
      await open(page, url);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, url).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("home", () => {
  test("the claim, the lightweight showcase gallery, category filtering, the theme box, and no coming soon section", async ({
    page,
  }) => {
    await open(page, "/en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Not another starting point.",
    );
    await expect(page.getByText("Full RTL", { exact: true })).toBeVisible();
    await expect(page.getByText("Works with")).toBeVisible();
    await expect(page.getByRole("link", { name: /Browse all \d+ components/ })).toHaveAttribute(
      "href",
      "/en/docs/components",
    );

    // Lightweight opening: zero canvas loops on the home page.
    await expect(page.locator("canvas")).toHaveCount(0);

    // The showcase gallery renders curated specimens with links to component pages and live controls.
    const gallery = page.getByRole("region", { name: "Live components" });
    await expect(gallery.getByRole("link", { name: "Timeline" })).toHaveAttribute(
      "href",
      "/en/docs/components/timeline",
    );
    await expect(gallery.getByRole("button", { name: /Hold to deploy/ })).toBeVisible();

    // Filtering by category narrows the showcase immediately.
    await page
      .getByRole("group", { name: "Filter by category" })
      .getByRole("button", { name: "Charts" })
      .click();
    await expect(gallery.getByRole("link", { name: "Area Chart" })).toBeVisible();
    await expect(gallery.getByRole("link", { name: "Timeline" })).toHaveCount(0);

    // The page, header included, sits in the box that wears the theme.
    const look = page.locator(".site-look");
    await expect(look.getByRole("banner")).toBeVisible();
    await expect(look).not.toHaveAttribute("data-ok-colors");
    await expect(page.getByRole("group", { name: "Theme of this page" })).toHaveCount(0);

    await expect(page.getByText("Arabic-first")).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Coming soon" })).toHaveCount(0);
    await expect(page.getByText("Coming soon")).toHaveCount(0);

    // The Arabic page has the same claim and gallery in its own language, right to left.
    await open(page, "/ar");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ليست نقطة بداية أخرى.");
    await expect(page.getByRole("button", { name: /اضغط مطولًا للنشر/ })).toBeVisible();
    await expect(page.locator(".home-body")).toHaveAttribute("dir", "rtl");
  });
});

test.describe("not found", () => {
  for (const [locale, title, searchName] of [
    ["en", "Page not found", "Search"],
    ["ar", "الصفحة غير موجودة", "بحث"],
  ] as const) {
    test(`${locale}: says what happened and offers search and links`, async ({ page }) => {
      const response = await page.goto(`/${locale}/does-not-exist`);
      expect(response?.status()).toBe(404);
      await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      const main = page.getByRole("main");
      await main.getByRole("button", { name: searchName }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(main.getByRole("link")).toHaveCount(5);
    });
  }
});

// The pages for Label, Input, Textarea and Field show every example their MDX names, in both languages.
for (const locale of ["en", "ar"] as const) {
  for (const item of ["label", "input", "textarea", "field"]) {
    test(`${locale}: /docs/components/${item} shows every example it lists`, async ({ page }) => {
      const mdx = readFileSync(`content/${locale}/docs/components/${item}.mdx`, "utf8");
      const names = [...mdx.matchAll(/<ComponentPreview name="([^"]+)"/g)].map(
        (match) => match[1]!,
      );
      expect(names.length).toBeGreaterThan(0);
      // A preview with an `option` is one answer to a second choice drawn beside the tabs, so the
      // options that sit together in one tab share one stage (the picked option shows).
      let stages = 0;
      let afterOption = false;
      for (const line of mdx.split("\n")) {
        const preview = line.match(/<ComponentPreview name="[^"]+"([^>]*)\/>/);
        if (preview) {
          const isOption = /\boption="/.test(preview[1]!);
          if (!(isOption && afterOption)) stages += 1;
          afterOption = isOption;
        } else if (line.trim() !== "") {
          afterOption = false;
        }
      }
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      await open(page, `/${locale}/docs/components/${item}`);
      await expect(page.locator(".stage-canvas")).toHaveCount(stages + 1);
      // The page also opens with the preview named in its front matter. Each canvas has a rendered part, not an empty frame.
      for (const canvas of await page.locator(".stage-canvas").all()) {
        await expect(canvas.locator("input, textarea, label, [data-slot]").first()).toBeAttached();
      }
      expect(problems).toEqual([]);
    });
  }
}

test("the components index lists the items and has no coming soon section while nothing is planned", async ({
  page,
}) => {
  await open(page, "/en/docs/components");
  const main = page.getByRole("main");
  await expect(main.locator(".cards").getByRole("link", { name: /^Icon/ })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Coming soon" })).toHaveCount(0);
  await expect(main.locator(".cards").getByRole("link", { name: /^Button/ })).toBeVisible();
  await expect(main.locator(".cards").getByRole("link", { name: /^Tooltip/ })).toBeVisible();
  // Separator and Badge are written now, so they are cards and not in the list of what is coming.
  await expect(main.locator(".cards").getByRole("link", { name: /^Separator/ })).toBeVisible();
  await expect(main.locator(".cards").getByRole("link", { name: /^Badge/ })).toBeVisible();
  await expect(main.locator(".cards").getByRole("link", { name: /^Avatar/ })).toBeVisible();
  await expect(main.locator(".cards").getByRole("link", { name: /^Card/ })).toBeVisible();
  await expect(main.locator(".cards").getByRole("link", { name: /^Skeleton/ })).toBeVisible();
  await expect(main.locator(".cards").getByRole("link", { name: /^Loader/ })).toBeVisible();
});

for (const endpoint of registryEndpoints()) {
  test(`registry: ${endpoint.path} is served with CORS`, async ({ request }) => {
    const response = await request.get(endpoint.path);
    expect(response.status()).toBe(200);
    expect(response.headers()["access-control-allow-origin"]).toBe("*");
    expect(response.headers()["cache-control"]).toContain("max-age");
    expect(await response.json()).toHaveProperty("name");
  });
}

// Button's own code is on every page now (the header's Toolbar and the Code copy button are Buttons),
// so the marker is text from one example of the Button page: a page ships an example only when it
// shows it.
async function loadsScriptWith(page: Page, url: string, marker: string): Promise<boolean> {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".js")) bodies.push(response.text());
  });
  await open(page, url);
  await page.waitForLoadState("networkidle");
  return (await Promise.all(bodies)).some((body) => body.includes(marker));
}

// A project name in `content/examples/button/use-destructive.tsx`, the fourth example of the Button page.
const BUTTON_EXAMPLE_TEXT = "Archive 2024";

test.describe("examples are loaded per page", () => {
  // The home page is not in the list: its wall of live components shows Buttons.
  for (const url of ["/en/docs/installation", "/en/docs/components", "/ar/docs/components/icon"]) {
    test(`${url} ships no Button example`, async ({ page }) => {
      expect(await loadsScriptWith(page, url, BUTTON_EXAMPLE_TEXT)).toBe(false);
    });
  }

  test("the Button page ships it", async ({ page }) => {
    expect(await loadsScriptWith(page, "/en/docs/components/button", BUTTON_EXAMPLE_TEXT)).toBe(
      true,
    );
  });
});

test.describe("header menu", () => {
  test("the Components panel is as wide as the header and shows one category of components at a time", async ({
    page,
  }) => {
    await open(page, "/en/docs/installation");
    const nav = header(page).locator(".site-nav");
    // Docs is a plain link, so it has no panel to open.
    await expect(nav.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/en/docs");
    await nav.getByRole("button", { name: "Components" }).click();
    const panel = page.locator('[data-slot="navigation-menu-viewport"]');
    await expect(panel).toBeVisible();
    // One category at a time: the list is at the start, the links of the chosen one beside it.
    for (const category of [
      "Actions",
      "Forms & inputs",
      "Pickers & media",
      "Charts",
      "AI chat",
      "AI agents",
      "Effects",
    ]) {
      await expect(panel.getByRole("button", { name: new RegExp(`^${category}`) })).toBeVisible();
    }
    await expect(panel.getByRole("link", { name: "Line Chart" })).toHaveCount(0);
    await panel.getByRole("button", { name: /^Charts/ }).hover();
    await expect(panel.getByRole("link", { name: "Line Chart" })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Button", exact: true })).toHaveCount(0);
    await panel.getByRole("button", { name: /^Actions/ }).click();
    await expect(panel.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "href",
      "/en/docs/components/button",
    );
    await expect(panel.getByRole("link", { name: "All components" })).toHaveAttribute(
      "href",
      "/en/docs/components",
    );
    const bar = (await header(page).locator(".site-header-inner").boundingBox())!;
    const box = (await panel.boundingBox())!;
    expect(Math.abs(box.x - bar.x)).toBeLessThan(16);
    expect(Math.abs(box.width - bar.width)).toBeLessThan(16);
    await panel.getByRole("link", { name: "Button", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/docs\/components\/button$/);
    await expect(panel).toBeHidden();
    // The item is the one the reader is in.
    await expect(nav.getByRole("button", { name: "Components" })).toHaveAttribute(
      "data-active",
      "",
    );
  });

  for (const [locale, name, rtl] of [
    ["en", "Components", false],
    ["ar", /^المكوّنات$/, true],
  ] as const) {
    test(`${locale}: one highlight glides between the links of the panel, by pointer and by keyboard`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await open(page, `/${locale}/docs`);
      await header(page).locator(".site-nav").getByRole("button", { name }).click();
      const bar = page.locator('[data-slot="navigation-menu-glide-bar"]');
      const rows = page.locator("[data-glide-row]");
      await expect(rows.nth(1)).toBeVisible();
      // Before the pointer is on a link there is no highlight.
      await expect(bar).not.toHaveAttribute("data-on", "");
      await rows.nth(1).hover();
      await expect(bar).toHaveAttribute("data-on", "");
      const place = async (index: number) => {
        const row = (await rows.nth(index).boundingBox())!;
        await expect
          .poll(async () => {
            const box = (await bar.boundingBox())!;
            return [
              Math.abs(box.y - row.y) < 1.5,
              Math.abs(box.height - row.height) < 1.5,
              Math.abs(box.x - row.x) < 1.5,
              Math.abs(box.width - row.width) < 1.5,
            ];
          })
          .toEqual([true, true, true, true]);
      };
      await place(1);
      await rows.nth(3).hover();
      await place(3);
      // The bar is painted: the row is not what shows the highlight.
      expect(await bar.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(
        "rgba(0, 0, 0, 0)",
      );
      expect(await rows.nth(3).evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(
        "rgba(0, 0, 0, 0)",
      );
      // Its corner is the panel's minus the gap around it, so the two are concentric.
      const [panelRadius, barRadius, gap] = await bar.evaluate((node) => {
        const panel = node.closest('[data-slot="navigation-menu-viewport"]')!;
        return [
          parseFloat(getComputedStyle(panel).borderTopLeftRadius),
          parseFloat(getComputedStyle(node).borderTopLeftRadius),
          parseFloat(getComputedStyle(panel).getPropertyValue("--ok-menu-pad")) * 16,
        ] as [number, number, number];
      });
      expect(barRadius).toBeCloseTo(Math.max(panelRadius - gap, 0), 0);
      // The keyboard moves it too, and it follows the direction of the page.
      await rows.nth(3).focus();
      await page.keyboard.press("ArrowUp");
      await place(2);
      expect(await bar.evaluate((node) => getComputedStyle(node).direction)).toBe(
        rtl ? "rtl" : "ltr",
      );
      // Leaving the panel fades it out.
      await page.mouse.move(5, 400);
      await page.keyboard.press("Escape");
    });

    test(`${locale}: with reduced motion there is no bar, and a link has its own background when pointed at`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, `/${locale}/docs`);
      await header(page).locator(".site-nav").getByRole("button", { name }).click();
      const rows = page.locator("[data-glide-row]");
      await rows.nth(2).hover();
      await expect(page.locator('[data-slot="navigation-menu-glide-bar"]')).toBeHidden();
      await expect
        .poll(() => rows.nth(2).evaluate((node) => getComputedStyle(node).backgroundColor))
        .not.toBe("rgba(0, 0, 0, 0)");
    });
  }
});

// A reader's stored Preview settings are on the page from the first paint. The pages are static
// and wear the default look, so a head script writes the stored look on <html> and a script at the
// end of <body> copies it onto the elements that wear it, both before React has hydrated. The test
// holds the app's scripts back, so what it sees is what a reader sees before hydration.
test.describe("stored Preview settings before hydration", () => {
  test("the stored look is on the page without any of the app's JavaScript", async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem(
        "ok-preview-settings",
        JSON.stringify({ shape: "sharp", radius: "large", variant: "soft", ring: true }),
      ),
    );
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/en/docs/components/button", { waitUntil: "domcontentloaded" });

    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-pv-stale", "");
    await expect(root).not.toHaveAttribute("data-hydrated", "true");
    await expect(root).toHaveAttribute("data-pv-shape", "sharp");
    await expect(root).toHaveAttribute("data-pv-variant", "soft");

    const bar = page.locator("header.site-header");
    await expect(bar).toHaveAttribute("data-ok-shape", "sharp");
    await expect(bar).toHaveAttribute("data-look-variant", "soft");
    expect(await bar.evaluate((el) => el.style.getPropertyValue("--ok-radius"))).toBe("0.75rem");

    const canvas = page.getByTestId("preview").first();
    await expect(canvas).toHaveAttribute("data-ok-shape", "sharp");
    // The examples inside are not drawn in the default look: a placeholder bar stands where the
    // control will be, the stage says it is busy, and a hidden line says what it waits for.
    await expect(canvas.locator("> *").first()).toBeHidden();
    const frame = page.locator(".stage-frame").first();
    await expect(frame).toHaveAttribute("aria-busy", "true");
    await expect(frame.locator(".stage-loading")).toHaveText("Loading example");
    // One line of status rolls through sentences about this component and the stored look: drawn by
    // CSS alone, hidden from assistive technology (the status above is the one announcement).
    const line = frame.locator(".stage-line");
    await expect(line).toBeVisible();
    await expect(line).toHaveAttribute("aria-hidden", "true");
    await expect(line).toContainText(/Loading .+…/);
    await expect(line).toContainText("Applying your look:");
    await expect(line.locator("bdi")).toHaveAttribute("data-look", /^sharp, soft/);
    expect(await line.locator("> span").count()).toBe(4);
    expect(
      await line
        .locator("> span")
        .nth(1)
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("pv-roll");
    expect(
      await canvas.evaluate((el) => {
        const bar = getComputedStyle(el, "::after");
        return { content: bar.content, height: bar.height, opacity: bar.opacity };
      }),
    ).toMatchObject({ content: '""', height: "36px" });

    // With no JavaScript ever arriving, the example is shown as drawn after four seconds, and the
    // placeholder goes: an empty box is never left behind.
    await expect(canvas.locator("> *").first()).toBeVisible({ timeout: 8_000 });
    await expect
      .poll(() => canvas.evaluate((el) => getComputedStyle(el, "::after").opacity))
      .toBe("0");
  });

  test("the default look and corrupt storage leave the page as it is drawn", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("ok-preview-settings", "{broken"));
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/en/docs/components/button", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveAttribute("data-pv-stale", "");
    await expect(page.locator("header.site-header")).toHaveAttribute("data-ok-shape", "rounded");
    await expect(page.getByTestId("preview").first().locator("> *").first()).toBeVisible();
  });

  test("with the app running, the same look stays and the examples show", async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem(
        "ok-preview-settings",
        JSON.stringify({ shape: "sharp", variant: "bare" }),
      ),
    );
    await open(page, "/en/docs/components/button");
    await expect(page.locator("html")).toHaveAttribute("data-pv-ready", "");
    await expect(page.locator(".stage-frame").first()).not.toHaveAttribute("aria-busy", "true");
    await expect(page.locator(".stage-line").first()).toBeHidden();
    await expect(page.locator("header.site-header")).toHaveAttribute("data-ok-shape", "sharp");
    await expect(page.getByTestId("preview").first().locator("> *").first()).toBeVisible();
  });
});

// The scripts above change the server's markup before React runs. React must not report that as a
// mismatch (in production it would also fall back to client rendering of the tree), so every
// element a script touches carries `suppressHydrationWarning`.
test.describe("hydration with a stored look", () => {
  const LOOKS: Record<string, Record<string, unknown> | null> = {
    default: null,
    "max, soft, zinc, teal": {
      shape: "rounded",
      radius: "max",
      variant: "soft",
      base: "zinc",
      accent: "teal",
    },
    "dark, sharp, bare, ring": { shape: "sharp", variant: "bare", ring: true, theme: "dark" },
    "rtl direction": { dir: "rtl", dirLocale: "en", variant: "soft" },
  };
  const PAGES = [
    "/en/docs/components/input",
    "/en/docs/components/switch",
    "/en",
    "/en/docs/foundation",
    "/en/create",
    "/en/colors",
    "/ar/docs/components/input",
  ];

  for (const [name, look] of Object.entries(LOOKS)) {
    test(`reports no mismatch: ${name}`, async ({ page }) => {
      test.setTimeout(180_000);
      const problems: string[] = [];
      page.on("console", (msg) => {
        if (
          msg.type() === "error" &&
          /hydrat|did not match|recoverable|minified react error/i.test(msg.text())
        )
          problems.push(msg.text().slice(0, 3000));
      });
      page.on("pageerror", (error) => problems.push(`pageerror: ${error.message.slice(0, 300)}`));
      if (look)
        await page.addInitScript(
          (value) => localStorage.setItem("ok-preview-settings", JSON.stringify(value)),
          look,
        );
      for (const path of PAGES) {
        await page.goto(path, { waitUntil: "load" });
        await expect(page.locator("html")).toHaveAttribute("data-pv-ready", "", {
          timeout: 60_000,
        });
        await expect(page.locator("[aria-busy='true']")).toHaveCount(0);
        expect(problems, path).toEqual([]);
      }
    });
  }
});

// The field variant and the focus ring reach every component as a class string chosen in
// JavaScript, so the server draws them: a reader whose cookie names a look gets the same page
// prerendered in it (look-cookie.ts, proxy.ts). Nothing per component makes this work, so the tests
// compare whole subtrees, not named parts.
test.describe("the stored look on the first paint", () => {
  const PAGES = [
    "/en/docs/components/input",
    "/en/docs/components/button",
    "/en/docs/components/textarea",
    "/en/docs/components/switch",
    "/ar/docs/components/input/password",
    "/en",
  ];
  const LOOKS = {
    "soft, ring": { cookie: "soft.1", settings: { variant: "soft", ring: true } },
    "bare, dark": { cookie: "bare.0", settings: { variant: "bare", theme: "dark" } },
  } as const;

  // Every element's tag and classes inside the stage frames, the header and the sidebar search, and
  // the look an element declares. The home page has no stage and no sidebar, and the header's
  // classes are the same in both variants, so the declared variant is what tells `/en` apart.
  const snapshot = (page: Page) =>
    page.evaluate(() => {
      const look = (el: Element) => {
        const variant = el.getAttribute("data-look-variant");
        return variant ? `[${variant}]` : "";
      };
      return [
        ...document.querySelectorAll(".stage-frame, header.site-header, .sidebar-search"),
      ].map((root) =>
        [root, ...root.querySelectorAll("*")]
          // Popups mount when the app runs, in any look; what is visible must already match.
          // A clear button is absent until the client sees that the field has text, and an example's
          // reload button until the client sees that it has changed (a lazy part arriving counts).
          // A mention's chip is a React portal into its host, which no server can draw: UI SDK
          // writes the host and the label, and the chip arrives when the app runs. The host is
          // compared, what is inside it is not, and the labels are checked on their own below.
          .filter(
            (el) =>
              !el.closest(
                "[data-presentation], [role=listbox], [role=menu], [role=dialog], [data-slot=trigger-menu-content], [data-slot=input-clear], [data-stage-reload]",
              ) && !el.parentElement?.closest("[data-slot=token-input-host]"),
          )
          .map(
            (el) =>
              // The sidebar filter's transition list grows when it hydrates, in any look.
              `${el.tagName}.${[...el.classList]
                .filter((name) => !name.startsWith("transition-["))
                .sort()
                .join(".")}${look(el)}`,
          )
          .join("\n"),
      );
    });

  // What each mention reads as, without the trigger character and the kind a screen reader hears.
  const mentions = (page: Page) =>
    page
      .locator("[data-slot=token-input-host] > span:first-child")
      .evaluateAll((spans) => spans.map((el) => el.textContent!.replace(/^[@#/]/, "")));

  async function seed(page: Page, name: keyof typeof LOOKS) {
    const { cookie, settings } = LOOKS[name];
    await page
      .context()
      .addCookies([{ name: "ok-look", value: cookie, url: "http://localhost:3000" }]);
    await page.addInitScript(
      (value) => localStorage.setItem("ok-preview-settings", JSON.stringify(value)),
      settings,
    );
  }

  for (const name of Object.keys(LOOKS) as (keyof typeof LOOKS)[]) {
    test(`with the app's JavaScript blocked every page is already drawn in the look: ${name}`, async ({
      browser,
    }) => {
      test.setTimeout(120_000);
      for (const path of PAGES) {
        const blocked = await browser.newContext();
        const page = await blocked.newPage();
        await seed(page, name);
        await page.route("**/_next/static/**/*.js", (route) => route.abort());
        await page.goto(path, { waitUntil: "domcontentloaded" });
        // Nothing waits for the app: no placeholder, no hidden example.
        await expect(page.locator("html")).not.toHaveAttribute("data-pv-stale", "");
        const first = page.locator(".stage-canvas > *").first();
        if (await first.count()) await expect(first).toBeVisible();
        const drawn = await snapshot(page);
        const drawnMentions = await mentions(page);
        await blocked.close();

        // The default look draws other classes: the page really changed.
        const plain = await browser.newContext();
        const plainPage = await plain.newPage();
        await plainPage.route("**/_next/static/**/*.js", (route) => route.abort());
        await plainPage.goto(path, { waitUntil: "domcontentloaded" });
        const stock = await snapshot(plainPage);
        await plain.close();
        expect(drawn.join("|"), `${path} differs from the default look`).not.toBe(stock.join("|"));

        // And it is what the app draws once it runs: no element changes class on hydration.
        const live = await browser.newContext();
        const livePage = await live.newPage();
        await seed(livePage, name);
        await livePage.goto(path);
        await expect(livePage.locator("html")).toHaveAttribute("data-pv-ready", "");
        const hydrated = await snapshot(livePage);
        expect(await mentions(livePage), `${path} mentions`).toEqual(drawnMentions);
        if (path.endsWith("/textarea")) expect(drawnMentions).toContain("Maya Chen");
        await live.close();
        expect(hydrated.length).toBe(drawn.length);
        hydrated.forEach((html, i) => {
          const want = html.split("\n");
          const got = drawn[i]!.split("\n");
          expect(got, `${path} #${i}`).toEqual(want);
        });
      }
    });
  }

  test("a reader whose cookie and storage disagree gets the placeholder, never a mismatch", async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" && /hydrat|did not match|minified react/i.test(msg.text()))
        problems.push(msg.text().slice(0, 300));
    });
    page.on("pageerror", (error) => problems.push(error.message));
    await page
      .context()
      .addCookies([{ name: "ok-look", value: "bare.1", url: "http://localhost:3000" }]);
    await page.addInitScript(() =>
      localStorage.setItem("ok-preview-settings", JSON.stringify({ variant: "soft" })),
    );
    await page.goto("/en/docs/components/input");
    await expect(page.locator("html")).toHaveAttribute("data-pv-ready", "");
    // The page was drawn in bare and the reader stored soft, which is the default look: the app
    // drew soft, and the cookie now follows the storage, so it is removed (the default look is
    // never a cookie value).
    await expect
      .poll(async () => (await page.context().cookies()).find((c) => c.name === "ok-look")?.value)
      .toBeUndefined();
    expect(problems).toEqual([]);
  });

  test("changing the variant in the settings sets the cookie, resetting removes it", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/button");
    const cookie = async () =>
      (await page.context().cookies()).find((c) => c.name === "ok-look")?.value;
    await page.evaluate(() => {
      const store = JSON.parse(localStorage.getItem("ok-preview-settings") ?? "{}");
      localStorage.setItem("ok-preview-settings", JSON.stringify({ ...store, variant: "bare" }));
    });
    await page.reload();
    await expect.poll(cookie).toBe("bare.0");
    await page.evaluate(() => localStorage.removeItem("ok-preview-settings"));
    await page.reload();
    await expect.poll(cookie).toBeUndefined();
  });

  test("only the docs answer to the cookie, and crawlers and Markdown never do", async ({
    request,
  }) => {
    const headers = { cookie: "ok-look=soft.1" };
    const plain = await request.get("/en/docs/components/input");
    const looked = await request.get("/en/docs/components/input", { headers });
    expect(plain.status()).toBe(200);
    expect(looked.status()).toBe(200);
    const plainHtml = await plain.text();
    const lookedHtml = await looked.text();
    expect(lookedHtml).not.toBe(plainHtml);
    // The canonical page and its metadata are those of the page, not of the look's address.
    expect(lookedHtml).toContain(
      'rel="canonical" href="https://ui.omqkhafi.dev/en/docs/components/input"',
    );
    expect(plainHtml).not.toContain("~soft");
    // The home page too, and an unknown cookie value is ignored.
    expect(await (await request.get("/en", { headers })).text()).not.toBe(
      await (await request.get("/en")).text(),
    );
    expect(
      await (
        await request.get("/en/docs/components/input", {
          headers: { cookie: "ok-look=../x.1" },
        })
      ).text(),
    ).toBe(plainHtml);
    // Create, Colors and the Markdown twin are not drawn in a look.
    for (const path of ["/en/create", "/en/colors"]) {
      const a = await (await request.get(path, { headers })).text();
      const b = await (await request.get(path)).text();
      expect(a).toBe(b);
    }
    const md = await request.get("/en/docs/components/input", {
      headers: { ...headers, accept: "text/markdown" },
    });
    expect(md.headers()["content-type"]).toContain("markdown");
    expect((await request.get("/en/docs/components/input.md", { headers })).status()).toBe(200);
  });
});

// A chart's first example offers System or Custom series colors. Two states, so one toggle in the
// corner group of the stage, with the reload and the expand buttons, pressed for Custom.
test.describe("the colors toggle of a chart stage", () => {
  for (const [path, rtl] of [
    ["/en/docs/components/area-chart", false],
    ["/ar/docs/components/area-chart", true],
  ] as const) {
    test(`${path}: one toggle in the tool group, not a segmented control`, async ({ page }) => {
      await open(page, path);
      const frame = page.locator(".stage-frame").first();
      await expect(frame.locator(".stage-colors")).toHaveCount(0);
      await expect(frame.getByRole("radio")).toHaveCount(0);
      const tools = frame.locator(".stage-tools");
      const toggle = tools.locator("button[aria-pressed]");
      await expect(toggle).toHaveCount(1);
      // Custom is the default, so the toggle rests unpressed like the tools beside it.
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
      await expect(toggle).not.toHaveAttribute("data-pressed", "");
      await expect(toggle).toHaveAccessibleName(rtl ? "ألوان النظام" : "System colors");
      const canvas = frame.getByTestId("preview");
      await expect(canvas).toHaveAttribute("data-chart-colors", "custom");

      // The same size as the other tools, first in the group, and at the end corner.
      const [a, b] = await Promise.all([
        toggle.boundingBox(),
        tools.locator(".stage-tool").last().boundingBox(),
      ]);
      expect(a!.width).toBe(b!.width);
      expect(a!.height).toBe(b!.height);
      expect(rtl ? a!.x > b!.x : a!.x < b!.x).toBe(true);
      const box = (await frame.boundingBox())!;
      expect(rtl ? a!.x < box.x + box.width / 2 : a!.x > box.x + box.width / 2).toBe(true);

      await page.mouse.move(0, 0);
      await toggle.hover();
      await expect(page.getByRole("tooltip")).toContainText(
        rtl ? "استخدام ألوان النظام" : "Use system colors",
      );
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-pressed", "true");
      await expect(toggle).toHaveAttribute("data-pressed", "");
      await expect(canvas).toHaveAttribute("data-chart-colors", "system");
      await page.mouse.move(0, 0);
      await toggle.hover();
      await expect(page.getByRole("tooltip")).toContainText(
        rtl ? "العودة إلى الألوان المخصصة" : "Back to custom colors",
      );
      // The change shows the reload button, and reloading returns to the default, custom colors.
      await frame
        .getByRole("button", { name: rtl ? "إعادة تحميل المثال" : "Reload example" })
        .click();
      await expect(toggle).toHaveAttribute("aria-pressed", "false");
      await expect(canvas).toHaveAttribute("data-chart-colors", "custom");
      await toggle.click();
      await toggle.click();
      await expect(canvas).toHaveAttribute("data-chart-colors", "custom");
    });
  }

  test("it is in the server's HTML, unpressed, in the stored look, before any script runs", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    await context.addCookies([{ name: "ok-look", value: "soft.1", url: "http://localhost:3000" }]);
    const page = await context.newPage();
    await page.addInitScript(() =>
      localStorage.setItem("ok-preview-settings", JSON.stringify({ variant: "soft", ring: true })),
    );
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/en/docs/components/area-chart", { waitUntil: "domcontentloaded" });
    const toggle = page
      .locator(".stage-frame")
      .first()
      .locator(".stage-tools button[aria-pressed]");
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).not.toHaveAttribute("data-pressed", "");
    await expect(page.locator("html")).not.toHaveAttribute("data-pv-stale", "");
    await context.close();
  });
});
