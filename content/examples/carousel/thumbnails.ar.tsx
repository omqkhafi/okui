import * as React from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselViewport,
} from "@/components/okui/carousel";
import { cn } from "@/lib/utils";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// The gallery and the strip share one page. Pressing a thumbnail shows its slide.
export default function CarouselThumbnailsExample() {
  const [page, setPage] = React.useState(1);
  const strip = React.useRef<HTMLDivElement>(null);
  const show = (next: number) => {
    setPage(next);
    strip.current
      ?.querySelectorAll("button")
      [next - 1]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Carousel aria-label="الصور" page={page} onPageChange={show} items={photos.map(tile)} />
      <Carousel
        ref={strip}
        aria-label="المصغّرات"
        dragFree
        slidesPerPage="auto"
        perView={4}
        gap="sm"
      >
        <CarouselViewport>
          <CarouselContent>
            {photos.map((name, index) => (
              <CarouselItem key={name} aria-label={name}>
                <button
                  type="button"
                  aria-pressed={page === index + 1}
                  onClick={() => show(index + 1)}
                  className={cn(
                    "ok-focus-ring block w-full rounded-(--ok-radius-control) border border-transparent bg-linear-to-br from-muted to-accent p-2 text-start text-xs outline-transparent",
                    "aria-pressed:border-foreground",
                  )}
                >
                  {name}
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
      </Carousel>
    </div>
  );
}
