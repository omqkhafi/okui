import { Carousel } from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// The arrows show while the pointer is over the slides, or focus is inside, and hide when it leaves.
// On a screen with no hover they stay shown.
export default function CarouselHoverExample() {
  return (
    <div className="w-full max-w-md">
      <Carousel aria-label="الصور" arrows="hover" items={photos.map(tile)} indicators />
    </div>
  );
}
