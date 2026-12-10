import { Carousel } from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// The bar follows the scroll on every frame, from the first slide to the last.
export default function CarouselProgressExample() {
  return (
    <div className="w-full max-w-md">
      <Carousel aria-label="الصور" items={photos.map(tile)} progress />
    </div>
  );
}
