import { Carousel } from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex h-full items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// The viewport needs a height: `--ok-carousel-height` is 20rem, and two slides share it here.
export default function CarouselVerticalExample() {
  return (
    <div className="w-full max-w-sm">
      <Carousel
        aria-label="الصور"
        orientation="vertical"
        perView={2}
        className="[--ok-carousel-height:15rem]"
        items={photos.map(tile)}
        indicators
      />
    </div>
  );
}
