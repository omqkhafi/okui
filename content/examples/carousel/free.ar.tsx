import { Carousel } from "@/components/okui/carousel";

const products = [
  "المنتج 1",
  "المنتج 2",
  "المنتج 3",
  "المنتج 4",
  "المنتج 5",
  "المنتج 6",
  "المنتج 7",
  "المنتج 8",
];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// `dragFree` lets a swipe coast to wherever it stops, and the nearest page becomes the current one.
export default function CarouselFreeExample() {
  return (
    <div className="w-full max-w-2xl">
      <Carousel
        aria-label="المنتجات"
        dragFree
        slidesPerPage="auto"
        perView={2.5}
        gap="sm"
        items={products.map(tile)}
        progress
      />
    </div>
  );
}
