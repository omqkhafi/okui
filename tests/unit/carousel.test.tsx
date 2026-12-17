// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "../../registry/okui/components/carousel";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/carousel.tsx", "utf8");
const slides = ["a", "b", "c", "d"].map((name) => <span key={name}>{name}</span>);
const html = (props: Partial<React.ComponentProps<typeof Carousel>> = {}) =>
  renderToStaticMarkup(<Carousel aria-label="Photos" items={slides} {...props} />);

describe("Carousel", () => {
  test("is a named region described as a carousel, with a slide for each item named by its place", () => {
    const out = html();
    expect(out).toContain('role="region"');
    expect(out).toContain('aria-label="Photos"');
    expect(out).toContain('aria-roledescription="carousel"');
    expect(out.match(/data-slot="carousel-item"/g)).toHaveLength(4);
    expect(out).toContain('aria-roledescription="slide"');
    for (const place of ["1 of 4", "2 of 4", "3 of 4", "4 of 4"])
      expect(out).toContain(`aria-label="${place}"`);
  });

  test("draws Previous and Next over the slides unless arrows are off", () => {
    expect(html()).toContain('aria-label="Previous slide"');
    expect(html()).toContain('aria-label="Next slide"');
    expect(html({ arrows: false })).not.toContain("carousel-previous");
  });

  test("arrows can show only on hover or focus, and then stay shown where there is no hover", () => {
    const always = html();
    expect(always).not.toContain("group-hover/stage:opacity-100");
    const hover = html({ arrows: "hover" });
    expect(hover).toContain("opacity-0");
    expect(hover).toContain("group-hover/stage:opacity-100");
    expect(hover).toContain("group-focus-within/stage:opacity-100");
    expect(hover).toContain("pointer-coarse:opacity-100");
    // They settle in over the swap-in time and leave over the shorter swap-out time.
    expect(hover).toContain("scale-106");
    expect(hover).toContain("group-hover/stage:duration-(--ok-dur-swap-in)");
    expect(hover).toContain("duration-(--ok-dur-swap-out)");
    expect(hover).toContain('aria-label="Next slide"');
  });

  test("draws only the controls it is asked for", () => {
    const plain = html();
    expect(plain).not.toContain("carousel-indicator");
    expect(plain).not.toContain("carousel-progress");
    expect(plain).not.toContain("carousel-play-toggle");
    const full = html({ indicators: true, progress: true, playToggle: true });
    expect(full).toContain('aria-label="Choose a slide"');
    expect(full).toContain('data-slot="carousel-progress"');
    expect(full).toContain("Start the slideshow");
  });

  test("the dots are there on the server, one for each slide, before anything is measured", () => {
    const out = html({ indicators: true });
    expect(out.match(/data-slot="carousel-indicator"/g)).toHaveLength(4);
    expect(out).toContain('aria-label="Go to slide 1"');
    expect(out).toContain('role="tablist"');
  });

  test("perView, the gap and the effect are set on the root and the slides", () => {
    const out = html({ perView: 2.5, gap: "lg", effect: "scale" });
    expect(out).toContain("--ok-carousel-per-view:2.5");
    expect(out).toContain("[--ok-carousel-gap:var(--ok-space-stack-xl)]");
    expect(out).toContain("scale-[calc(1-var(--ok-carousel-away)*0.1)]");
    expect(html({ effect: "fade" })).toContain("opacity-[calc(1-var(--ok-carousel-away)*0.65)]");
    expect(html()).not.toContain("--ok-carousel-away");
  });

  test("a vertical carousel says so, and its controls use the vertical arrows", () => {
    const out = html({ orientation: "vertical" });
    expect(out).toContain('data-orientation="vertical"');
    expect(out).toContain("inset-x-0 top-(--ok-space-inset-xs)");
  });

  test("the parts compose, and a slide keeps an aria-label of its own", () => {
    const out = renderToStaticMarkup(
      <Carousel aria-label="Featured">
        <CarouselViewport>
          <CarouselContent>
            <CarouselItem aria-label="Dunes">one</CarouselItem>
            <CarouselItem>two</CarouselItem>
          </CarouselContent>
        </CarouselViewport>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>,
    );
    expect(out).toContain('aria-label="Dunes"');
    expect(out).toContain('aria-label="2 of 2"');
    expect(out).toContain("carousel-previous");
    expect(out).toContain("carousel-next");
  });

  test("speaks Arabic in an Arabic page", () => {
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Carousel aria-label="الصور" items={slides} indicators playToggle />
      </MessagesProvider>,
    );
    expect(out).toContain('aria-roledescription="عرض شرائح"');
    expect(out).toContain('aria-roledescription="شريحة"');
    expect(out).toContain('aria-label="1 من 4"');
    expect(out).toContain("الشريحة السابقة");
    expect(out).toContain("الانتقال إلى الشريحة 1");
    expect(out).toContain("تشغيل العرض");
  });

  test("the words are in both languages, and the play and pause names differ", () => {
    expect(en.carouselSlide(2, 5)).toBe("2 of 5");
    expect(ar.carouselSlide(2, 5)).toBe("2 من 5");
    for (const messages of [en, ar]) {
      expect(messages.carouselGoTo(3)).toContain("3");
      expect(messages.carouselPlay).not.toBe(messages.carouselPause);
    }
  });

  test("uses logical CSS only, and starts and stops the rotation through the UI SDK", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr|left|right)-/);
    expect(source).toContain("@ui-sdk/react/carousel");
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
  });
});
