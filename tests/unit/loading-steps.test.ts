// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import { LOOK_TOKEN, loadingSteps } from "../../app/_lib/loading-steps";

describe("the sentences shown while an example loads", () => {
  test("both languages have the same number, 3 to 4, and say the component and the look", () => {
    const en = loadingSteps("en", "Password input");
    const ar = loadingSteps("ar", "حقل كلمة المرور");
    expect(en.length).toBe(ar.length);
    expect(en.length).toBeGreaterThanOrEqual(3);
    expect(en.length).toBeLessThanOrEqual(4);
    expect(en.some((step) => step.includes("Password input"))).toBe(true);
    expect(ar.some((step) => step.includes("حقل كلمة المرور"))).toBe(true);
    for (const steps of [en, ar]) {
      expect(steps.filter((step) => step.includes(LOOK_TOKEN)).length).toBe(1);
      expect(steps.some((step) => step.includes("{name}"))).toBe(false);
    }
  });

  test("the Arabic sentences are Arabic", () => {
    for (const step of loadingSteps("ar", "X")) expect(step).toMatch(/[؀-ۿ]/);
  });
});
