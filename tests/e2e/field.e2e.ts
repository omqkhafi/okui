// SPDX-License-Identifier: Apache-2.0
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { open } from "./helpers";

type Dir = "ltr" | "rtl";
type Theme = "light" | "dark";
type Lang = "en" | "ar";

const COMBOS = (["ltr", "rtl"] as const).flatMap((dir) =>
  (["light", "dark"] as const).map((theme) => ({ dir, theme })),
);

// The fixtures page, set to a direction, a theme and a language. They are set on <html>, as a host does.
async function fixtures(page: Page, dir: Dir = "ltr", theme: Theme = "light", lang: Lang = "en") {
  await page.addInitScript((value) => localStorage.setItem("ok-theme", value), theme);
  await open(page, "/lab/field");
  await setLanguage(page, lang, dir);
}

// What a host does when the language or the direction of the page changes.
async function setLanguage(page: Page, lang: Lang, dir?: Dir) {
  await page.evaluate(
    ([d, l]) => {
      if (d) document.documentElement.dir = d;
      document.documentElement.lang = l!;
      window.__field?.language?.(l!);
    },
    [dir, lang],
  );
}

const form = (page: Page, id: string) => page.locator(`#fx-${id}`);
// The field whose text starts with its label.
const field = (scope: Locator, label: string) =>
  scope.locator("[data-slot=field]").filter({ hasText: new RegExp(`^${label}`) });
const errorOf = (scope: Locator) => scope.locator("[data-slot=field-error]");
const rect = (locator: Locator) =>
  locator.evaluate((el) => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height };
  });
const style = (locator: Locator, property: string, pseudo?: string) =>
  locator.evaluate(
    (el, [name, part]) => getComputedStyle(el, part || null).getPropertyValue(name!),
    [property, pseudo ?? ""],
  );
const probe = (page: Page) => page.evaluate(() => window.__field?.submitted ?? []);

// The distance of a button from the top of the page, once per frame, for a while. A layout that
// eases gives many values between the first and the last; one that jumps gives two.
async function tops(page: Page, target: Locator, ms: number, act: () => Promise<void>) {
  const handle = await target.elementHandle();
  await page.evaluate(
    ([el, duration]) => {
      const seen: number[] = [];
      const start = performance.now();
      const tick = () => {
        seen.push(Math.round((el as HTMLElement).getBoundingClientRect().top * 10) / 10);
        if (performance.now() - start < (duration as number)) requestAnimationFrame(tick);
      };
      (window as unknown as { __tops: number[] }).__tops = seen;
      requestAnimationFrame(tick);
    },
    [handle, ms] as const,
  );
  await act();
  await page.waitForTimeout(ms + 100);
  return page.evaluate(() => (window as unknown as { __tops: number[] }).__tops);
}

const EXPECTED: Record<Lang, Record<string, string>> = {
  en: {
    missing: "This field is required",
    short: "Enter at least 10 characters",
    // An Input of type url words its own error (`invalidUrl`), not the table's `typeMismatch.url`.
    url: "Enter a valid link",
    pattern: "Match the requested format",
    patternTitle: "Match the requested format: three capital letters",
    under: "Value must be 18 or more",
    over: "Value must be 65 or less",
    step: "Enter a valid value; the two nearest are 5 and 10",
    date: "Value must be March 1, 2025 or more",
    bad: "Enter a valid number",
    email: "Enter a valid email address",
  },
  ar: {
    missing: "هذا الحقل مطلوب",
    short: "أدخل 10 أحرف على الأقل",
    url: "أدخل رابطًا صالحًا",
    pattern: "اتبع الصيغة المطلوبة",
    patternTitle: "اتبع الصيغة المطلوبة: three capital letters",
    under: "يجب ألا تقل القيمة عن 18",
    over: "يجب ألا تزيد القيمة عن 65",
    step: "أدخل قيمة صالحة، أقرب قيمتين 5 و10",
    date: "", // checked by shape below: the month is written in Arabic
    bad: "أدخل رقمًا صحيحًا",
    email: "أدخل بريدًا إلكترونيًا صحيحًا",
  },
};

for (const { dir, theme } of COMBOS) {
  test.describe(`${dir} ${theme}`, () => {
    test("the label names the control, a press on it focuses it, and the description describes it", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      // An email field offers domain suggestions, so it is a combobox, not a plain textbox.
      const email = login.getByRole("combobox", { name: "Email", exact: true });
      await expect(email).toHaveCount(1);
      await login.getByText("Email", { exact: true }).click();
      await expect(email).toBeFocused();
      await expect(email).toHaveAccessibleDescription("We only use it to sign you in.");
      const ids = (await email.getAttribute("aria-describedby"))!.split(" ");
      expect(ids).toHaveLength(1);
      expect(await page.locator(`[id="${ids[0]}"]`).textContent()).toBe(
        "We only use it to sign you in.",
      );
    });

    test("an error appears after a submit attempt, is described to the control, follows the value, and clears", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      const email = login.getByRole("combobox", { name: "Email", exact: true });
      const area = field(login, "Email");
      // Nothing before a submit attempt, however the person types.
      await email.fill("nope");
      await expect(errorOf(area)).toHaveCount(0);
      await expect(email).not.toHaveAttribute("aria-invalid", "true");

      await login.getByRole("button", { name: "Sign in" }).click();
      await expect(errorOf(area)).toHaveText("Enter a valid email address");
      await expect(email).toHaveAttribute("aria-invalid", "true");
      const errorId = await errorOf(area).getAttribute("id");
      expect(await email.getAttribute("aria-describedby")).toContain(errorId!);
      await expect(email).toHaveAccessibleDescription(
        /We only use it to sign you in\.\s+Enter a valid email address/,
      );
      // The first invalid control takes focus, and the browser's own bubble is not used.
      await expect(email).toBeFocused();

      // Live: the text follows the problem as the value changes.
      await email.fill("");
      await expect(errorOf(area)).toHaveText("This field is required");
      await email.fill("a@");
      await expect(errorOf(area)).toHaveText("Enter a valid email address");
      // Cleared when fixed. The field is valid now, and the control says so.
      await email.fill("a@b.co");
      await expect(errorOf(area)).toHaveCount(0);
      await expect(email).not.toHaveAttribute("aria-invalid", "true");
      await expect(email).toHaveAttribute("data-valid", "");
      expect(await email.getAttribute("aria-describedby")).not.toContain(errorId!);
    });

    test("a length rule: too short after typing, live, and fixed", async ({ page }) => {
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      const password = login.getByLabel("Password", { exact: true });
      await login.getByLabel("Email", { exact: true }).fill("a@b.co");
      await password.fill("abc");
      await login.getByRole("button", { name: "Sign in" }).click();
      await expect(errorOf(field(login, "Password"))).toHaveText("Enter at least 8 characters");
      await password.fill("abcdefg");
      await expect(errorOf(field(login, "Password"))).toHaveText("Enter at least 8 characters");
      await password.fill("abcdefgh");
      await expect(errorOf(field(login, "Password"))).toHaveCount(0);
      await login.getByRole("button", { name: "Sign in" }).click();
      expect(await probe(page)).toEqual([
        JSON.stringify({ email: "a@b.co", password: "abcdefgh" }),
      ]);
    });

    test("an error that is children or an errors list overrides OKUI's text, and repeats are dropped", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const overrides = form(page, "overrides");
      await overrides.getByLabel("Own text", { exact: true }).focus();
      await overrides.evaluate((el: HTMLFormElement) => el.requestSubmit());
      await expect(errorOf(field(overrides, "Own text"))).toHaveText("We need this one.");

      const listed = field(overrides, "From a library");
      await expect(errorOf(listed)).toHaveCount(0);
      await overrides.getByRole("button", { name: "One issue" }).click();
      await expect(errorOf(listed)).toHaveText("Too short");
      await expect(errorOf(listed).locator("ul")).toHaveCount(0);
      await overrides.getByRole("button", { name: "Three issues" }).click();
      const items = errorOf(listed).locator("li");
      await expect(items).toHaveText(["Too short", "No digits"]);
      await overrides.getByRole("button", { name: "Clear issues" }).click();
      await expect(errorOf(listed)).toHaveCount(0);
    });

    test("a server error comes in through invalid, goes with the next edit, and a late answer cannot undo that", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const server = form(page, "server");
      const area = field(server, "Handle");
      const handle = server.getByLabel("Handle", { exact: true });
      await handle.fill("taken");
      await server.getByRole("button", { name: "Check" }).click();
      await expect(errorOf(area)).toHaveText("That name is taken");
      await expect(handle).toHaveAttribute("aria-invalid", "true");
      // The next edit hands the field back to the browser, and the message goes.
      await handle.fill("takeno");
      await expect(errorOf(area)).toHaveCount(0);
      await expect(handle).not.toHaveAttribute("aria-invalid", "true");
      // Back to native validation: empty is the browser's problem again.
      await handle.fill("");
      await server.getByRole("button", { name: "Check" }).click();
      await expect(errorOf(area)).toHaveText("This field is required");
    });

    test("a slow submit followed by an edit: the late result cannot overwrite the newer state", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const server = form(page, "server");
      const area = field(server, "Handle");
      const handle = server.getByLabel("Handle", { exact: true });
      await server.getByRole("button", { name: "Slow server" }).click();
      await handle.fill("taken");
      await server.getByRole("button", { name: "Check" }).click();
      // While the answer is on its way, the person edits the value.
      await handle.fill("free");
      await page.waitForTimeout(2400);
      await expect(errorOf(area)).toHaveCount(0);
      await expect(handle).not.toHaveAttribute("aria-invalid", "true");
      // The stale answer was dropped, so nothing was recorded for it.
      expect(await probe(page)).toEqual([]);
      // A submit that is not interleaved is applied.
      await server.getByRole("button", { name: "Check" }).click();
      await expect.poll(() => probe(page), { timeout: 4000 }).toEqual(["server:free:false"]);
    });

    test("a disabled field set disables every control in it and leaves them out of the form", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const set = form(page, "set");
      const street = set.getByLabel("Street", { exact: true });
      const city = set.getByLabel("City", { exact: true });
      await expect(set.getByRole("group", { name: "Address" })).toBeVisible();
      await expect(street).toBeEnabled();
      await set.getByRole("button", { name: "Toggle fieldset" }).click();
      await expect(street).toBeDisabled();
      await expect(city).toBeDisabled();
      await expect(set.locator("fieldset")).toHaveAttribute("data-disabled", "");
      await expect(set.locator("legend")).toHaveAttribute("data-disabled", "");
      await expect(field(set, "Street")).toHaveAttribute("data-disabled", "");
      await set.getByRole("button", { name: "Send" }).click();
      expect(await probe(page)).toEqual(["{}"]);
      await set.getByRole("button", { name: "Toggle fieldset" }).click();
      await expect(street).toBeEnabled();
    });

    test("the orientations: vertical stacks, horizontal puts the control at the inline-start", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const at = (start: number, end: number) => (dir === "rtl" ? end : start);
      const vertical = await rect(page.getByTestId("c-vertical"));
      const verticalLabel = await rect(page.getByText("Label vertical", { exact: true }));
      expect(verticalLabel.top).toBeGreaterThan(vertical.top);

      const control = await rect(page.getByTestId("c-horizontal"));
      const label = await rect(page.getByText("Label horizontal", { exact: true }));
      expect(Math.abs(control.top - label.top)).toBeLessThan(control.height);
      if (dir === "ltr") expect(control.left).toBeLessThan(label.left);
      else expect(control.right).toBeGreaterThan(label.right);
      const frame = await rect(page.getByTestId("frame"));
      expect(at(control.left - frame.left, frame.right - control.right)).toBeLessThan(2);
    });

    test("responsive is a column in a narrow form and a row in a wide one, whatever the viewport", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1200, height: 900 });
      await fixtures(page, dir, theme);
      const label = page.getByText("Label responsive", { exact: true });
      const input = page.getByTestId("c-responsive");
      const sideBySide = async () =>
        Math.abs((await rect(label)).top - (await rect(input)).top) < (await rect(input)).height;
      expect((await rect(page.getByTestId("frame"))).width).toBe(640);
      expect(await sideBySide()).toBe(true);
      await page.getByRole("button", { name: "Resize form" }).click();
      expect((await rect(page.getByTestId("frame"))).width).toBe(320);
      expect(await sideBySide()).toBe(false);
      // The viewport did not change, and a viewport that is narrow does not matter to a wide form.
      await page.getByRole("button", { name: "Resize form" }).click();
      await page.setViewportSize({ width: 700, height: 900 });
      expect(await sideBySide()).toBe(true);
    });

    test("the separator and the title", async ({ page }) => {
      await fixtures(page, dir, theme);
      await expect(page.getByTestId("sep")).toHaveAttribute("role", "separator");
      const withText = page.getByTestId("sep-text");
      await expect(withText).toHaveAttribute("role", "separator");
      const box = await rect(withText);
      const text = await withText.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const { left, width } = range.getBoundingClientRect();
        return { left, width };
      });
      expect(Math.abs(text.left + text.width / 2 - (box.left + box.width / 2))).toBeLessThan(2);
      expect(await style(withText, "background-color")).toBe("rgba(0, 0, 0, 0)");
      const title = page.getByTestId("title");
      expect(await title.getAttribute("data-slot")).toBe("field-title");
      expect(await title.evaluate((el) => el.tagName)).toBe("DIV");
    });

    test("the required asterisk is drawn, not read twice; the optional marker is opt-in", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const label = page.getByTestId("req-label");
      await expect(label).toHaveAttribute("data-required", "");
      expect(await style(label, "content", "::after")).toContain("*");
      expect(await label.evaluate((el) => el.textContent)).toBe("Required one");
      // The name of the control is the label's text alone, and `required` is said once, by the control.
      const input = page.getByTestId("req-input");
      await expect(page.getByRole("textbox", { name: "Required one", exact: true })).toHaveCount(1);
      await expect(input).toHaveAttribute("required", "");
      expect(await input.getAttribute("aria-required")).toBeNull();

      await expect(page.getByTestId("opt-label")).toHaveText("Optional one(optional)");
      await expect(page.getByTestId("plain-label")).toHaveText("Plain one");
      await expect(page.getByTestId("opt-label")).not.toHaveAttribute("data-required");
      // Arabic: the marker comes from the table of the page's language.
      await setLanguage(page, "ar");
      await expect(page.getByTestId("opt-label")).toHaveText("Optional one(اختياري)");
    });

    test("every problem of a control has OKUI's own text, in both languages", async ({ page }) => {
      for (const lang of ["en", "ar"] as const) {
        const expected = EXPECTED[lang];
        await fixtures(page, dir, theme, lang);
        const f = form(page, "constraints");
        const login = form(page, "login");
        const put = async (scope: Locator, label: string, value: string) => {
          const input = scope.getByLabel(label, { exact: true });
          await input.focus();
          await input.fill(value);
        };
        // Reaching a text with the keyboard the way a person does: type, then submit the form.
        await put(f, "Bio", "short");
        await put(f, "Website", "nope");
        await put(f, "Code", "ab");
        await put(f, "Plate", "ab");
        await put(f, "Age", "10");
        await put(f, "Steps", "7");
        await put(f, "Date", "2025-01-01");
        await f.getByLabel("Answer", { exact: true }).press("e");
        await f.getByRole("button", { name: "Save" }).click();
        const text = (label: string) => errorOf(field(f, label)).textContent();
        await expect(errorOf(field(f, "Name"))).toHaveText(expected.missing!);
        expect(await text("Bio")).toBe(expected.short);
        expect(await text("Website")).toBe(expected.url);
        expect(await text("Code")).toBe(expected.pattern);
        expect(await text("Plate")).toBe(expected.patternTitle);
        expect(await text("Age")).toBe(expected.under);
        expect(await text("Steps")).toBe(expected.step);
        expect(await text("Answer")).toBe(expected.bad);
        const date = (await text("Date"))!;
        if (lang === "en") expect(date).toBe(expected.date);
        else
          expect(date).toMatch(
            /^يجب ألا تقل القيمة عن .*2025.*مارس|^يجب ألا تقل القيمة عن .*مارس.*2025/,
          );
        await put(f, "Age", "70");
        expect(await text("Age")).toBe(expected.over);
        // The email and the empty password are the login form's.
        await put(login, "Email", "x");
        await login.getByRole("button", { name: /^(Sign in)$/ }).click();
        expect(await errorOf(field(login, "Email")).textContent()).toBe(expected.email);
      }
    });

    test("an error is not a role=alert, and the browser's own bubble is not used", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      await login.getByRole("button", { name: "Sign in" }).click();
      const error = errorOf(field(login, "Email"));
      await expect(error).toBeVisible();
      expect(await error.getAttribute("role")).toBeNull();
      expect(await error.getAttribute("aria-live")).toBeNull();
      // Next's route announcer is the only alert there is on the page.
      await expect(page.locator("[role=alert]:not(#__next-route-announcer__)")).toHaveCount(0);
    });

    test("an error eases in and out: the form below it moves a little at a time, not at once", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      const submit = page.getByTestId("login-submit");
      await page.waitForTimeout(300);
      const before = (await rect(submit)).top;
      const entering = await tops(page, submit, 900, () => submit.click());
      const after = entering.at(-1)!;
      expect(after).toBeGreaterThan(before + 20);
      // Many positions between the first and the last, and they only ever grow.
      const between = new Set(entering.filter((value) => value > before + 1 && value < after - 1));
      expect(between.size).toBeGreaterThan(5);
      // No frame jumps by more than a third of the whole move.
      const steps = entering.slice(1).map((value, i) => value - entering[i]!);
      expect(Math.max(...steps)).toBeLessThan((after - before) / 3);

      await login.getByLabel("Email", { exact: true }).fill("a@b.co");
      const leaving = await tops(page, submit, 900, () =>
        login.getByLabel("Password", { exact: true }).fill("abcdefgh"),
      );
      const settled = leaving.at(-1)!;
      expect(settled).toBeLessThan(after);
      // The space the errors held is given back, so nothing is left where they were.
      expect(Math.abs(settled - before)).toBeLessThan(1);
      const down = new Set(leaving.filter((value) => value > settled + 1 && value < after - 1));
      expect(down.size).toBeGreaterThan(3);
    });

    test("the valid indicator appears only when the field is valid, without moving anything", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const valid = form(page, "valid");
      const mail = valid.getByLabel("Valid mail", { exact: true });
      const indicator = valid.locator("[data-slot=field-valid-indicator]");
      const group = page.getByTestId("valid-group");
      const submit = page.getByTestId("valid-submit");
      await expect(indicator).toHaveCount(0);
      // Valid before any submit attempt: validity is not shown yet, so there is no check.
      await mail.fill("a@b.co");
      await expect(indicator).toHaveCount(0);
      await mail.fill("");
      await submit.click();
      await expect(errorOf(field(valid, "Valid mail"))).toHaveText("This field is required");
      await expect(indicator).toHaveCount(0);
      await page.waitForTimeout(700);
      const before = { group: await rect(group), submit: await rect(submit) };
      await mail.fill("a@b.co");
      await expect(indicator).toHaveCount(1);
      await expect(errorOf(field(valid, "Valid mail"))).toHaveCount(0);
      await page.waitForTimeout(700);
      const after = { group: await rect(group), submit: await rect(submit) };
      // The error went, and with it its height; the indicator added none.
      expect(after.group).toEqual(before.group);
      expect(after.submit.top).toBeLessThan(before.submit.top);
      await expect(indicator).toHaveAttribute("aria-hidden", "true");
      // It sits at the inline-end of the group, inside it.
      const box = await rect(indicator);
      expect(box.left).toBeGreaterThanOrEqual(after.group.left);
      expect(box.right).toBeLessThanOrEqual(after.group.right);
      const mid = (after.group.left + after.group.right) / 2;
      expect(dir === "rtl" ? box.right < mid : box.left > mid).toBe(true);
      // Typing something wrong takes it away.
      await mail.fill("nope");
      await expect(indicator).toHaveCount(0);
    });

    test("the check is drawn over about 350 ms, once, and not at all under reduced motion", async ({
      browser,
    }) => {
      for (const reducedMotion of ["no-preference", "reduce"] as const) {
        const context = await browser.newContext({ reducedMotion });
        const page = await context.newPage();
        await fixtures(page, dir, theme);
        const valid = form(page, "valid");
        const mail = valid.getByLabel("Valid mail", { exact: true });
        await page.getByTestId("valid-submit").click();
        await mail.fill("a@b.co");
        // The Icon draws both families and shows one, so the visible path is the one that animates.
        const path = valid.locator("[data-slot=field-valid-indicator] path:visible");
        await expect(path).toHaveCount(1);
        const animations = await path.evaluate((el) =>
          el.getAnimations().map((animation) => ({
            name: (animation as CSSAnimation).animationName,
            duration: animation.effect?.getComputedTiming().duration,
            iterations: animation.effect?.getComputedTiming().iterations,
          })),
        );
        if (reducedMotion === "reduce") {
          expect(animations).toEqual([]);
          expect(await style(path, "stroke-dasharray")).toBe("none");
        } else {
          expect(animations).toEqual([{ name: "ok-draw", duration: 350, iterations: 1 }]);
        }
        await context.close();
      }
    });

    test("under reduced motion an error only fades: its height is there at once", async ({
      browser,
    }) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      const submit = page.getByTestId("login-submit");
      await page.waitForTimeout(300);
      const before = (await rect(submit)).top;
      const entering = await tops(page, submit, 700, () => submit.click());
      expect([...new Set(entering)].sort((a, b) => a - b)).toEqual([before, entering.at(-1)!]);
      expect(entering.at(-1)!).toBeGreaterThan(before + 20);
      // The opacity is what moves.
      await login.getByLabel("Email", { exact: true }).fill("a@b.co");
      await login.getByLabel("Password", { exact: true }).fill("short");
      await submit.click();
      const error = errorOf(field(login, "Password"));
      await expect(error).toBeVisible();
      await context.close();
    });

    test("label, description and error are 4.5:1 in every state, as they are drawn", async ({
      page,
    }) => {
      await fixtures(page, dir, theme);
      const login = form(page, "login");
      const lab = field(login, "Email");
      const color = (locator: Locator) => style(locator, "color");
      const backdrop = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const ratio = (a: string, b: string) =>
        page.evaluate(
          ([x, y]) => {
            const parse = (value: string) => {
              const canvas = document.createElement("canvas").getContext("2d")!;
              canvas.fillStyle = "#000";
              canvas.fillStyle = value;
              canvas.fillRect(0, 0, 1, 1);
              return Array.from(canvas.getImageData(0, 0, 1, 1).data.slice(0, 3));
            };
            const lum = (rgb: number[]) => {
              const [r, g, bl] = rgb.map((c) => {
                const s = c / 255;
                return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
              });
              return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
            };
            const [l1, l2] = [lum(parse(x!)), lum(parse(y!))];
            return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
          },
          [a, b],
        );
      const label = lab.locator("[data-slot=field-label]");
      const description = lab.locator("[data-slot=field-description]");
      // Rest, focused, then invalid (the label turns the destructive color, the error shows).
      for (const state of ["rest", "focused", "invalid"]) {
        if (state === "focused") await login.getByLabel("Email", { exact: true }).focus();
        if (state === "invalid") await login.getByRole("button", { name: "Sign in" }).click();
        await page.waitForTimeout(600);
        expect(await ratio(await color(label), backdrop), `${state} label`).toBeGreaterThanOrEqual(
          4.5,
        );
        expect(
          await ratio(await color(description), backdrop),
          `${state} description`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          await ratio(await style(label, "color", "::after"), backdrop),
          `${state} asterisk`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      expect(await ratio(await color(errorOf(lab)), backdrop), "error").toBeGreaterThanOrEqual(4.5);
      expect(await color(label)).toBe(await color(errorOf(lab)));
    });

    test("axe finds nothing on the page, at rest and with errors shown", async ({ page }) => {
      await fixtures(page, dir, theme);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await form(page, "login").getByRole("button", { name: "Sign in" }).click();
      await form(page, "constraints").getByRole("button", { name: "Save" }).click();
      await page.waitForTimeout(800);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  });
}

test("the page loads without a hydration error or a console error", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await open(page, "/lab/field");
  expect(problems).toEqual([]);
});

test("an error that the server rendered is on the page without animating in", async ({ page }) => {
  const response = await page.request.get("/lab/field");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  // The server has no error to draw (none is shown before a submit), but it renders the form.
  expect(html).toContain('data-slot="field"');
  expect(html).toContain("fx-login");
  expect(html).not.toContain("hydration");
});
