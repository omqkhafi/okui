import * as React from "react";

import {
  Carousel,
  CarouselNext,
  CarouselPrevious,
  createCarouselController,
} from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// A controller pages the carousel from anywhere: the buttons can sit in a header, off to the side.
// `drag={false}` turns swiping and dragging off, so only the buttons and the keys move it.
export default function CarouselControllerExample() {
  const [carousel] = React.useState(createCarouselController);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">الصور</span>
        <div className="flex gap-1">
          <CarouselPrevious controller={carousel} />
          <CarouselNext controller={carousel} />
        </div>
      </div>
      <Carousel
        aria-label="الصور"
        controller={carousel}
        drag={false}
        items={photos.map(tile)}
        arrows={false}
      />
    </div>
  );
}
