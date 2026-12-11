// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

import { registryEndpoints } from "../support/registry";
import { CLEAR_CLIPBOARD_PERMISSIONS, open, openSettings } from "./helpers";

const header = (page: Page) => page.getByRole("banner");
const cliPanel = (page: Page) => page.getByRole("tabpanel", { name: /^(CLI|سطر الأوامر)$/ });
const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

test.describe("language", () => {
  test("the docs live under /docs, the header links to them, and the old addresses redirect", async ({
    page,
    request,
  }) => {
    const moved: [string, string][] = [
      ["/en/components/button", "/en/docs/components/button"],
      ["/ar/installation", "/ar/docs/installation"],
      ["/en/themes", "/en/docs/themes"],
      ["/en/foundation/motion", "/en/docs/foundation/motion"],
      ["/en/corrections", "/en/docs/corrections"],
      ["/en/components/button.md", "/en/docs/components/button.md"],
      ["/en/installation.md", "/en/docs/installation.md"],
    ];
    for (const [from, to] of moved) {
      const response = await request.get(from, { maxRedirects: 0 });
      expect([response.status(), response.headers().location], from).toEqual([308, to]);
    }
    await open(page, "/en");
    const nav = header(page).getByRole("navigation", { name: "Main" });
    // The docs are a Navigation Menu: the trigger opens a panel, and its first link is the entry.
    await nav.getByRole("button", { name: "Docs" }).click();
    await page.getByRole("link", { name: /^Documentation/ }).click();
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
    await expect(nav.getByRole("link", { name: /^Icon/ })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Installation" })).not.toHaveAttribute(
      "aria-current",
      "page",
    );
    // The list of planned components is empty, so nothing is marked as coming: Tooltip is a link.
    await expect(nav.locator('[aria-disabled="true"]')).toHaveCount(0);
    await expect(nav.getByText("Soon")).toHaveCount(0);
    await expect(nav.getByRole("link", { name: /^Tooltip/ })).toBeVisible();
    await expect(nav.getByRole("link", { name: /^Button/ })).toBeVisible();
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
    for (const name of [
      "Installation",
      "Usage",
      "API reference",
      "Tokens",
      "Accessibility",
      "RTL",
      "Related",
    ]) {
      await expect(toc.getByRole("link", { name, exact: true })).toBeVisible();
    }
    await page.evaluate(() => document.getElementById("rtl")?.scrollIntoView());
    await expect(toc.getByRole("link", { name: "RTL", exact: true })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await toc.getByRole("link", { name: "Tokens", exact: true }).click();
    await expect(page).toHaveURL(/#tokens$/);
  });

  test("the page ends with previous and next links in sidebar order, and an edit link", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/icon");
    const pager = page.getByRole("navigation", { name: "Pages" });
    await expect(pager.getByRole("link", { name: /Previous\s*Button/ })).toBeVisible();
    await expect(pager.getByRole("link", { name: /Next\s*Label/ })).toBeVisible();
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
  test("Ctrl+K opens the palette, arrows and Enter open a result, focus returns on close", async ({
    page,
  }) => {
    await open(page, "/en/docs/installation");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search the documentation" });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox");
    await expect(input).toBeFocused();
    await input.fill("shape");
    const options = dialog.getByRole("option");
    await expect(options.first()).toContainText("Shape presets");
    await expect(options.first()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/en\/docs\/foundation#shapes$/);
    await expect(dialog).toBeHidden();
  });

  test("the button opens it and Escape returns focus to the button", async ({ page }) => {
    await open(page, "/en/docs/components");
    const button = header(page).getByRole("button", { name: "Search", exact: true });
    await expect(button).toContainText(/Ctrl\s*K|⌘/);
    await button.click();
    const dialog = page.getByRole("dialog", { name: "Search the documentation" });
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
    await dialog.getByRole("combobox").fill("الأيقونة");
    await expect(dialog.getByRole("option").first()).toContainText("الأيقونة");
    await dialog.getByRole("combobox").fill("shape");
    await expect(dialog.getByRole("option")).toHaveCount(0);
    await expect(dialog.getByRole("status")).toContainText("لا نتائج");
  });
});

test.describe("install block", () => {
  test.use({ permissions: [...CLEAR_CLIPBOARD_PERMISSIONS] });

  test("package-manager tabs switch the command and copy puts it on the clipboard", async ({
    page,
  }) => {
    await open(page, "/en/docs/components/icon");
    const panel = cliPanel(page);
    const tabs = panel.getByRole("tablist", { name: "Package manager" });
    await expect(panel.getByRole("tabpanel", { name: "bun" })).toContainText(
      "bunx --bun shadcn@latest add @okui/icon",
    );
    for (const [name, command] of [
      ["npm", "npx shadcn@latest add @okui/icon"],
      ["pnpm", "pnpm dlx shadcn@latest add @okui/icon"],
      ["yarn", "yarn dlx shadcn@latest add @okui/icon"],
      ["bun", "bunx --bun shadcn@latest add @okui/icon"],
    ] as const) {
      await tabs.getByRole("tab", { name, exact: true }).click();
      await expect(tabs.getByRole("tab", { name, exact: true })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(panel.getByRole("tabpanel", { name })).toHaveText(
        new RegExp(command.replaceAll("/", "\\/")),
      );
    }
    await tabs.getByRole("tab", { name: "pnpm", exact: true }).click();
    await panel
      .getByRole("tabpanel", { name: "pnpm" })
      .getByRole("button", { name: "Copy code" })
      .click();
    await expect(panel.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
    expect(await clipboard(page)).toBe("pnpm dlx shadcn@latest add @okui/icon");
  });

  test("arrow keys move between tabs, following the reading direction", async ({ page }) => {
    await open(page, "/ar/docs/components/icon");
    const tabs = cliPanel(page).getByRole("tablist", { name: "مدير الحزم" });
    await tabs.getByRole("tab", { name: "bun", exact: true }).focus();
    // In Arabic the visual right is the start, so ArrowLeft moves forward.
    await page.keyboard.press("ArrowLeft");
    const npm = tabs.getByRole("tab", { name: "npm", exact: true });
    await expect(npm).toBeFocused();
    await expect(npm).toHaveAttribute("aria-selected", "true");
  });

  test("Manual lists the files from the registry and copies them all", async ({ page }) => {
    await open(page, "/en/docs/components/icon");
    await page.getByRole("tab", { name: "Manual", exact: true }).click();
    const panel = page.getByRole("tabpanel", { name: "Manual" });
    for (const target of [
      "lib/okui/messages.ts",
      "hooks/okui/use-messages.tsx",
      "components/okui/icon.tsx",
    ]) {
      await expect(panel.getByRole("cell", { name: target, exact: true })).toBeVisible();
    }
    await expect(panel.getByRole("tabpanel", { name: "bun" })).toContainText(
      "bun add @hugeicons/react@1.1.10 @hugeicons/core-free-icons@4.4.0",
    );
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
    const reset = sheet.getByRole("button", { name: "Reset" });
    await expect(preview).toHaveAttribute("dir", "ltr");
    await expect(reset).toBeDisabled();
    await sheet.getByRole("radio", { name: "RTL" }).check();
    await sheet.getByRole("radio", { name: "Dark" }).check();
    await sheet.getByRole("radio", { name: "Pill" }).check();
    await sheet.getByRole("radio", { name: "Extra large", exact: true }).check();
    await expect(preview).toHaveCSS("--ok-radius", "1rem");
    await expect(preview).toHaveAttribute("dir", "rtl");
    await expect(preview).toHaveAttribute("data-ok-shape", "pill");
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
    await open(page, "/en/docs/components/card");
    await expect(page.getByTestId("preview").first()).toHaveAttribute("data-ok-shape", "pill");
    const again = await openSettings(page);
    await again.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByTestId("preview").first()).toHaveAttribute("data-ok-shape", "rounded");
    await expect(page.getByTestId("preview").first()).not.toHaveCSS("--ok-radius", "1rem");
    await expect(page.getByTestId("preview").first()).not.toHaveClass(/dark/);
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
    await open(page, "/en/docs/components/button");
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
    const code = page.getByRole("region", { name: "Code", exact: true });
    await expect(code).toContainText("export default function FoundationExample");
    const toggle = code.getByRole("button", { name: "Expand code" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(code.getByRole("button", { name: "Collapse code" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  test("code stays left-to-right on an Arabic page", async ({ page }) => {
    await open(page, "/ar/docs/components/icon");
    const block = page.locator(".code-block").first();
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
    await drawer.getByRole("link", { name: /^Icon/ }).click();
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
  test("hero, the wall of live components, the dock that themes the whole page with its header, and no coming soon section", async ({
    page,
  }) => {
    await open(page, "/en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Components that feel finished.",
    );
    await expect(page.getByRole("link", { name: "Browse components" }).first()).toBeVisible();
    await expect(page.getByText("Works with")).toBeVisible();

    // The wall runs real examples, each with a link to its page.
    const wall = page.getByRole("region", { name: "Live components" });
    await expect(wall.getByRole("link", { name: "Confirm Morph" })).toHaveAttribute(
      "href",
      "/en/docs/components/confirm-morph",
    );
    await expect(wall.getByRole("button", { name: /Delete project/ })).toBeVisible();

    // The page, header included, sits in the box that wears the theme. The command starts with
    // one component, and the page closes with its own heading.
    await expect(page.getByRole("heading", { name: "Start with one component" })).toBeVisible();
    const look = page.locator(".site-look");
    const take = page.getByRole("group", { name: "Install command" });
    const dock = page.getByRole("group", { name: "Theme of this page" });
    await expect(look.getByRole("banner")).toBeVisible();
    await expect(look).not.toHaveAttribute("data-ok-colors");
    await expect(take).toHaveText("bunx --bun shadcn@latest add @okui/button");
    const before = await header(page)
      .locator(".site-logo")
      .evaluate((el) => getComputedStyle(el).color);

    // An accent recolors the page and the header, and joins the command.
    await dock.getByRole("button", { name: "violet" }).click();
    await expect(dock.getByRole("button", { name: "violet" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(look).toHaveAttribute("data-ok-colors", "");
    await expect(take).toContainText("@okui/theme-accent-violet");
    await expect
      .poll(() =>
        header(page)
          .locator(".site-logo")
          .evaluate((el) => getComputedStyle(el).color),
      )
      .not.toBe(before);
    await dock.getByRole("button", { name: "slate" }).click();
    await expect(take).toHaveText(
      "bunx --bun shadcn@latest add @okui/button @okui/theme-slate @okui/theme-accent-violet",
    );

    // The shape reaches the header too, and the direction turns the examples only.
    await dock.getByRole("radio", { name: "Pill" }).click();
    await expect(look).toHaveAttribute("data-ok-shape", "pill");
    await expect(page.locator(".site-header")).toHaveAttribute("data-ok-shape", "pill");
    await dock.getByRole("radio", { name: "RTL" }).click();
    await expect(wall.locator(".wall-stage").first()).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");

    await expect(page.getByText("Arabic-first")).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Coming soon" })).toHaveCount(0);
    await expect(page.getByText("Coming soon")).toHaveCount(0);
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
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      await open(page, `/${locale}/docs/components/${item}`);
      await expect(page.locator(".stage-canvas")).toHaveCount(names.length + 1);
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

// Button's own code carries this attribute name. A page ships it only when it shows a Button.
async function loadsScriptWith(page: Page, url: string, marker: string): Promise<boolean> {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".js")) bodies.push(response.text());
  });
  await open(page, url);
  await page.waitForLoadState("networkidle");
  return (await Promise.all(bodies)).some((body) => body.includes(marker));
}

test.describe("examples are loaded per page", () => {
  // The home page is not in the list: its wall of live components shows Buttons.
  for (const url of ["/en/docs/installation", "/en/docs/components", "/ar/docs/components/icon"]) {
    test(`${url} ships no Button code`, async ({ page }) => {
      expect(await loadsScriptWith(page, url, "data-agent-confirm")).toBe(false);
    });
  }

  test("the Button page ships it", async ({ page }) => {
    expect(await loadsScriptWith(page, "/en/docs/components/button", "data-agent-confirm")).toBe(
      true,
    );
  });
});

test.describe("header menu", () => {
  for (const [locale, name, rtl] of [
    ["en", "Docs", false],
    ["ar", /^التوثيق$/, true],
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
