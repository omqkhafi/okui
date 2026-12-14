// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";

import {
  lookCookie,
  lookFromCookieHeader,
  lookSegment,
  parseLookCode,
  splitLookSlug,
} from "../../app/_lib/look-cookie";

describe("the look cookie", () => {
  test("only the looks that change the markup are codes; the default is not one", () => {
    expect(parseLookCode("soft.1")).toBe("soft.1");
    expect(parseLookCode("bare.0")).toBe("bare.0");
    for (const bad of [
      "soft.0",
      "outline.1",
      "soft",
      "soft.2",
      "../x.0",
      "",
      null,
      undefined,
      "soft.1;x",
    ])
      expect(parseLookCode(bad as string)).toBeNull();
  });

  test("reads it from a Cookie header", () => {
    expect(lookFromCookieHeader("a=1; ok-look=soft.1; b=2")).toBe("soft.1");
    expect(lookFromCookieHeader("ok-look=nope")).toBeNull();
    expect(lookFromCookieHeader(null)).toBeNull();
  });

  test("a path segment round-trips, and anything else is left alone", () => {
    expect(lookSegment("soft.1")).toBe("~soft-1");
    expect(splitLookSlug(["~soft-1", "docs", "x"])).toEqual({
      look: "soft.1",
      slug: ["docs", "x"],
    });
    expect(splitLookSlug(["~soft-1"])).toEqual({ look: "soft.1", slug: [] });
    // The default look and unknown looks are not served under a segment of their own.
    expect(splitLookSlug(["~soft-0", "docs"]).look).toBeNull();
    expect(splitLookSlug(["~nope-1", "docs"]).look).toBeNull();
    expect(splitLookSlug(["docs", "~soft-1"])).toEqual({ look: null, slug: ["docs", "~soft-1"] });
  });

  test("the depth is a third part, only when it is not the variant's own", () => {
    expect(lookCookie("bare", false, true)).toContain("ok-look=bare.0.1;");
    expect(lookCookie("soft", true, true)).toContain("ok-look=soft.1.1;");
    expect(lookCookie("soft", false, false)).toContain("max-age=0");
    expect(parseLookCode("bare.0.1")).toBe("bare.0.1");
    // One look has one code, so the same page is not drawn twice.
    expect(parseLookCode("bare.0.0")).toBeNull();
    expect(parseLookCode("soft.1.0")).toBeNull();
    expect(lookSegment("bare.0.1")).toBe("~bare-0-1");
    expect(splitLookSlug(["~bare-0-1", "docs"])).toEqual({
      look: "bare.0.1",
      slug: ["docs"],
    });
  });

  test("writes a year-long cookie, and removes it for the default look", () => {
    expect(lookCookie("soft", true)).toContain("ok-look=soft.1");
    expect(lookCookie("soft", true)).toContain("max-age=31536000");
    expect(lookCookie("soft", false)).toContain("max-age=0");
  });
});
