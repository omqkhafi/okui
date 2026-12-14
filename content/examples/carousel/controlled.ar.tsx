import * as React from "react";

import { Button } from "@/components/okui/button";
import { Carousel } from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// `page` counts from 1. A change that is not set stays put: a swipe springs back.
export default function CarouselControlledExample() {
  const [page, setPage] = React.useState(1);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Carousel aria-label="الصور" page={page} onPageChange={setPage} items={photos.map(tile)} />
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground tabular-nums">
          الصفحة {page} من {photos.length}
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setPage(1)}>
            الأولى
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setPage(photos.length)}>
            الأخيرة
          </Button>
        </div>
      </div>
    </div>
  );
}
