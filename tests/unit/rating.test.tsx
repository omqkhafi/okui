// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { CircleIcon } from "@/lib/okui/icons/circle";
import { renderIcon } from "@/lib/okui/icon-render";

import { Field, FieldLabel } from "../../registry/okui/components/field";
import { Rating, RatingItem } from "../../registry/okui/components/rating";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

/** The path of the circle icon, which no star draws. */
const CIRCLE = renderIcon(CircleIcon, "rounded", "stroke").match(/ d="([^"]+)"/)![1]!;

// Without the icon module paths: a path such as `icons/arrow-left` names a drawing, not a side.
const source = readFileSync("registry/okui/components/rating.tsx", "utf8").replace(
  /@\/lib\/okui\/icons\/[\w-]+/g,
  "",
);
const html = (props: Partial<React.ComponentProps<typeof Rating>> = {}) =>
  renderToStaticMarkup(<Rating aria-label="Stay" defaultValue={3} {...props} />);
const arabic = (element: React.ReactElement) =>
  renderToStaticMarkup(<MessagesProvider lang="ar">{element}</MessagesProvider>);

const count = (out: string, pattern: RegExp) => out.match(pattern)?.length ?? 0;

describe("Rating", () => {
  // A Rating is not a text field: it has no box, no placeholder and no caret, so `variant` and
  // `focusRing` (the two options every text field takes, listed in field-look.test.tsx) have
  // nothing to change. Its look is the tone and the size, and its focus ring is drawn on the star.
  test("is a radio group with a star for every score and a checked one", () => {
    const out = html();
    expect(out).toContain('role="radiogroup"');
    expect(out).toContain('aria-label="Stay"');
    expect(count(out, /data-slot="rating-item"/g)).toBe(5);
    expect(count(out, /role="radio"/g)).toBe(5);
    expect(count(out, /aria-checked="true"/g)).toBe(1);
    // The checked one is the single tab stop.
    expect(count(out, /tabindex="0"/g)).toBe(1);
  });

  test("max sets the number of stars, and step makes a radio for every half", () => {
    expect(count(html({ max: 3 }), /data-slot="rating-item"/g)).toBe(3);
    const half = html({ step: 0.5, defaultValue: 2.5 });
    expect(count(half, /data-slot="rating-item"/g)).toBe(5);
    expect(count(half, /role="radio"/g)).toBe(10);
    expect(half).toContain(`aria-label="${en.ratingStars(2.5, 5)}"`);
  });

  test("each star's radio is named by the score and the maximum, in the page's language", () => {
    const out = html();
    expect(out).toContain('aria-label="1 of 5 stars"');
    expect(out).toContain('aria-label="5 of 5 stars"');
    const inArabic = arabic(<Rating aria-label="التقييم" defaultValue={3} />);
    expect(inArabic).toContain('aria-label="1 من 5 نجوم"');
    expect(inArabic).toContain('aria-label="5 من 5 نجوم"');
  });

  test("getValueLabel names the radios", () => {
    const out = html({ getValueLabel: (value, max) => `${value}/${max} hearts` });
    expect(out).toContain('aria-label="3/5 hearts"');
  });

  test("a score fills the stars up to it, and a fraction fills the last one partway", () => {
    const out = html({ readOnly: true, value: 3.7 });
    expect(count(out, /data-filled=""/g)).toBe(3);
    expect(count(out, /data-partial=""/g)).toBe(1);
    expect(out).toContain("--rating-fill:0.7");
    expect(out).toContain("--rating-fill:0");
  });

  test("a read-only rating is one image named by its score, with the radios hidden", () => {
    const out = renderToStaticMarkup(<Rating readOnly value={3.7} />);
    expect(out).toContain('role="img"');
    expect(out).toContain(`aria-label="${en.ratingReadOnly(3.7, 5)}"`);
    expect(out).toContain('aria-label="Rated 3.7 out of 5"');
    expect(out).not.toContain('role="radiogroup"');
    expect(count(out, /aria-hidden="true"/g)).toBeGreaterThan(5);
    expect(out).not.toContain('tabindex="0"');
  });

  test("a read-only rating keeps its own name in front of the score, and joins a labelledby", () => {
    const named = renderToStaticMarkup(<Rating readOnly value={4.2} aria-label="Camera" />);
    expect(named).toContain('aria-label="Camera: Rated 4.2 out of 5"');
    const joined = renderToStaticMarkup(
      <>
        <span id="cam">Camera</span>
        <Rating readOnly value={4.2} aria-labelledby="cam" id="r" />
      </>,
    );
    expect(joined).toContain('aria-labelledby="cam r"');
    expect(joined).toContain('aria-label="Rated 4.2 out of 5"');
    const inArabic = arabic(<Rating readOnly value={4.2} />);
    expect(inArabic).toContain(`aria-label="${ar.ratingReadOnly(4.2, 5)}"`);
    expect(ar.ratingReadOnly(4.2, 5)).toBe("التقييم 4.2 من 5");
  });

  test("disabled is on the root and the stars, and nothing is submitted", () => {
    const out = html({ disabled: true, name: "stay" });
    expect(out).toContain('data-disabled=""');
    expect(out).not.toContain('tabindex="0"');
  });

  test("name and required reach the native radios, so the score takes part in a form", () => {
    const out = html({ name: "stay", required: true });
    expect(count(out, /type="radio"/g)).toBe(5);
    expect(out).toContain('name="stay"');
    expect(out).toContain("required");
    expect(out).toContain("checked");
  });

  test("invalid marks the rating, and a Field names it", () => {
    const out = html({ invalid: true });
    expect(out).toContain('aria-invalid="true"');
    expect(out).toContain('data-invalid=""');
    const inField = renderToStaticMarkup(
      <Field>
        <FieldLabel>Rate your stay</FieldLabel>
        <Rating />
      </Field>,
    );
    expect(inField).toContain("Rate your stay");
    expect(inField).toContain('role="radiogroup"');
  });

  test("size and tone are tokens on the root", () => {
    const out = html({ size: "lg", tone: "warning" });
    expect(out).toContain("[--ok-rating-size:2rem]");
    expect(out).toContain("[--ok-rating-fill:var(--warning)]");
    expect(out).toContain('data-size="lg"');
    expect(html()).toContain("[--ok-rating-size:1.5rem]");
    expect(html()).toContain("[--ok-rating-fill:var(--primary)]");
  });

  test("draws the icon twice, an empty one and a filled one that is clipped to the star's share", () => {
    const out = html();
    expect(count(out, /data-slot="rating-empty"/g)).toBe(5);
    expect(count(out, /data-slot="rating-fill"/g)).toBe(5);
    expect(out).toContain("w-[calc(var(--rating-fill,0)*100%)]");
    expect(out).toContain("[&amp;_svg]:fill-current");
    expect(html({ solid: false })).not.toContain("[&amp;_svg]:fill-current");
  });

  test("an icon can be one for all or a function of the star's place", () => {
    const seen: number[] = [];
    const out = html({
      icon: (index) => {
        seen.push(index);
        return CircleIcon;
      },
    });
    expect(seen).toContain(1);
    expect(seen).toContain(5);
    expect(out).toContain(CIRCLE);
  });

  test("children as a function draw each star from its state", () => {
    const out = renderToStaticMarkup(
      <Rating aria-label="Score" defaultValue={2} max={3}>
        {({ index, fill }) => <b data-n={index}>{fill}</b>}
      </Rating>,
    );
    expect(out).toContain('data-n="1"');
    expect(out).toContain('<b data-n="2">1</b>');
    expect(out).toContain('<b data-n="3">0</b>');
    expect(out).not.toContain('data-slot="rating-empty"');
  });

  test("a RatingItem of its own sets the icon for its rating", () => {
    const out = renderToStaticMarkup(
      <Rating aria-label="Score">
        <RatingItem icon={CircleIcon} />
      </Rating>,
    );
    expect(out).toContain(CIRCLE);
  });

  test("showValue writes the score, hidden from a screen reader, and count the number of ratings", () => {
    const out = html({ readOnly: true, value: 4.5, showValue: "max", count: 1284 });
    expect(out).toMatch(/aria-hidden="true" data-slot="rating-value"[^>]*>4\.5 of 5</);
    expect(out).toContain("1,284 ratings");
    expect(out).not.toMatch(/data-slot="rating-text"[^>]*aria-hidden/);
    expect(html({ readOnly: true, value: 4, showValue: true })).toMatch(/>4</);
    expect(html({ readOnly: true, value: 4, count: 1 })).toContain("1 rating<");
    expect(html({ readOnly: true, value: 4, text: "Nobody yet" })).toContain("Nobody yet");
    // No score yet, nothing to write.
    expect(html({ defaultValue: null, showValue: true })).not.toContain('data-slot="rating-value"');
    // A rating with nothing beside it has no summary wrapper.
    expect(html()).not.toContain('data-slot="rating-summary"');
  });

  test("the score and the count are written in the page's language, with Western digits", () => {
    const out = arabic(
      <Rating readOnly value={3.7} aria-label="التقييم" showValue="max" count={1284} />,
    );
    expect(out).toContain("3.7 من 5");
    expect(out).toContain("1,284 تقييمًا");
    expect(out).not.toMatch(/[٠-٩]/);
  });

  test("the pop and the fill are plain classes and a motion component that reduced motion skips", () => {
    expect(source).toContain("useReducedMotion");
    expect(source).toContain("motion-reduce:transition-none");
    expect(source).toContain("EASE_OUT");
  });
});

describe("Rating messages", () => {
  test("the count takes the plural of each language", () => {
    expect(en.ratingCount(1)).toBe("1 rating");
    expect(en.ratingCount(2)).toBe("2 ratings");
    expect(ar.ratingCount(1)).toBe("تقييم واحد");
    expect(ar.ratingCount(2)).toBe("تقييمان");
    expect(ar.ratingCount(3)).toBe("3 تقييمات");
    expect(ar.ratingCount(10)).toBe("10 تقييمات");
    expect(ar.ratingCount(11)).toBe("11 تقييمًا");
    expect(ar.ratingCount(100)).toBe("100 تقييمًا");
  });

  test("the name of a score reads the noun after the maximum", () => {
    expect(en.ratingStars(4, 5)).toBe("4 of 5 stars");
    expect(en.ratingStars(1, 1)).toBe("1 of 1 star");
    expect(ar.ratingStars(4, 5)).toBe("4 من 5 نجوم");
    expect(ar.ratingStars(1, 3)).toBe("1 من 3 نجوم");
    expect(ar.ratingStars(2.5, 10)).toBe("2.5 من 10 نجوم");
    expect(ar.ratingStars(4, 11)).toBe("4 من 11 نجمة");
    expect(ar.ratingStars(1, 1)).toBe("1 من 1 نجمة");
    expect(ar.ratingStars(1, 2)).toBe("1 من 2 نجمتين");
  });

  test("the score with its maximum", () => {
    expect(en.ratingOutOf(4.5, 5)).toBe("4.5 of 5");
    expect(ar.ratingOutOf(4.5, 5)).toBe("4.5 من 5");
  });
});

describe("Rating source", () => {
  test("carries the license header", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
  });

  test("is drawn from the start side, never forced to a direction, and with token radii only", () => {
    expect(source).toContain("start-0");
    expect(source).not.toMatch(/\bdir=/);
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|full)\b/);
    expect(source).not.toMatch(/rounded-\[\d/);
    expect(source).toMatch(/rounded-\(--ok-radius-control-sm\)/);
  });

  test("takes no text from the file: names come from the messages", () => {
    expect(source).toContain("messages.ratingStars");
    expect(source).toContain("messages.ratingReadOnly");
    expect(source).toContain("messages.ratingCount");
    expect(source).toContain("messages.ratingOutOf");
    const code = source.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(code).not.toMatch(/["`][^"`\n]*\bstars?\b[^"`\n]*["`]/);
  });

  test("imports only the UI SDK rating, motion and OKUI paths", () => {
    expect(source).toContain('from "@ui-sdk/react/rating"');
    expect(source).not.toContain("@radix-ui");
    expect(source).not.toContain("@base-ui");
  });
});
