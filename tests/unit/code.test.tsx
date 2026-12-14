// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CodeInput } from "../../registry/okui/components/code-input";
import { formatCountdown, groupSizes, shownCharacter } from "../../registry/okui/lib/code";
import { ar, en } from "../../registry/okui/lib/messages";

describe("groups", () => {
  test("they must add up to the length, or the code is one group", () => {
    expect(groupSizes(6)).toEqual([6]);
    expect(groupSizes(6, [3, 3])).toEqual([3, 3]);
    expect(groupSizes(8, [4, 4])).toEqual([4, 4]);
    expect(groupSizes(6, [3, 2])).toEqual([6]);
    expect(groupSizes(6, [])).toEqual([6]);
    expect(groupSizes(6, [0, 6])).toEqual([6]);
    expect(groupSizes(6, [2.5, 3.5])).toEqual([6]);
  });
});

describe("countdown", () => {
  test("minutes and seconds, never below zero", () => {
    expect(formatCountdown(30)).toBe("0:30");
    expect(formatCountdown(65)).toBe("1:05");
    expect(formatCountdown(0)).toBe("0:00");
    expect(formatCountdown(-4)).toBe("0:00");
    expect(formatCountdown(9.2)).toBe("0:10");
  });
});

describe("masking", () => {
  test("a dot in place of the character, but the one just typed shows", () => {
    expect(shownCharacter("4", { mask: false, revealed: false })).toBe("4");
    expect(shownCharacter("4", { mask: true, revealed: false })).toBe("•");
    expect(shownCharacter("4", { mask: true, revealed: true })).toBe("4");
    expect(shownCharacter(undefined, { mask: true, revealed: false })).toBe("");
  });
});

describe("CodeInput markup", () => {
  const html = (props: Parameters<typeof CodeInput>[0] = {}) =>
    renderToStaticMarkup(<CodeInput aria-label="Code" {...props} />);
  const boxes = (out: string) => out.match(/data-slot="otp-input-slot"/g)?.length ?? 0;

  test("one box for each character, six by default", () => {
    expect(boxes(html())).toBe(6);
    expect(boxes(html({ length: 4 }))).toBe(4);
    expect(boxes(html({ length: 8 }))).toBe(8);
  });

  test("groups put a separator between them", () => {
    expect(html({ groups: [3, 3] }).match(/data-slot="otp-input-separator"/g)).toHaveLength(1);
    expect(html({ groups: [2, 2, 2] }).match(/data-slot="otp-input-separator"/g)).toHaveLength(2);
    expect(html().match(/data-slot="otp-input-separator"/g)).toBeNull();
  });

  test("one real field that asks for a one-time code, left to right", () => {
    const out = html();
    expect(out).toContain('autoComplete="one-time-code"');
    expect(out).toContain('dir="ltr"');
    expect(out).toContain('maxLength="6"');
    expect(out.match(/<input/g)).toHaveLength(1);
  });

  test("the value fills the boxes", () => {
    const out = html({ defaultValue: "482913" });
    for (const digit of ["4", "8", "2", "9", "1", "3"]) expect(out).toContain(`>${digit}<`);
  });

  test("masked, a code shows dots", () => {
    const out = html({ mask: true, defaultValue: "1234" });
    expect(out).not.toContain(">1<");
    expect(out.match(/•/g)).toHaveLength(4);
  });

  test("the field is named, and has a name when it was given none", () => {
    expect(html()).toContain('aria-label="Code"');
    expect(renderToStaticMarkup(<CodeInput />)).toContain(`aria-label="${en.verificationCode}"`);
  });

  test("an error marks the code wrong, tied to the field, and read out", () => {
    const out = html({ error: "Not right" });
    expect(out).toContain('aria-invalid="true"');
    expect(out).toContain("data-invalid");
    expect(out).toContain('role="alert"');
    expect(out).toContain("aria-errormessage=");
    expect(out).toContain("Not right");
  });

  test("invalid without a message marks it too, and a plain code is neither", () => {
    expect(html({ invalid: true })).toContain('aria-invalid="true"');
    expect(html({ invalid: true })).not.toContain('role="alert"');
    expect(html()).not.toContain('aria-invalid="');
    expect(html({ error: "x", invalid: false })).not.toContain('aria-invalid="');
  });

  test("success and loading", () => {
    expect(html({ success: true })).toContain("data-success");
    expect(html({ success: true, error: "x" })).not.toContain("data-success");
    const loading = html({ loading: true });
    expect(loading).toContain('aria-busy="true"');
    expect(loading).toContain('role="status"');
  });

  test("the name, the form and required go to the field", () => {
    const out = html({ name: "code", form: "verify", required: true });
    expect(out).toContain('name="code"');
    expect(out).toContain('form="verify"');
    expect(out).toContain("required");
  });

  test("one edge glides to the box typing goes to, and a halo is only asked for", () => {
    const out = html();
    expect(out.match(/data-slot="code-ring"/g)).toHaveLength(1);
    expect(out).not.toContain("outline:var(--ok-ring-width)");
    expect(html({ focusRing: true, variant: "outline" })).toContain("outline:var(--ok-ring-width)");
  });

  test("a countdown shows before the code can be sent again", () => {
    expect(html({ resendAfter: 30 })).toContain(en.resendIn("0:30"));
    expect(html()).not.toContain(en.resendCode);
  });
});

describe("messages", () => {
  test("both languages say it", () => {
    for (const messages of [en, ar]) {
      expect(messages.verificationCode).toBeTruthy();
      expect(messages.resendCode).toBeTruthy();
      expect(messages.resendIn("0:30")).toContain("0:30");
    }
  });
});
