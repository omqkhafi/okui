import { Carousel } from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// The shown slide is centered and the ones beside it peek in. Pressing one pages to it.
export default function CarouselPeekExample() {
  return (
    <div className="w-full max-w-xl">
      <Carousel
        aria-label="الصور"
        align="center"
        perView={1.6}
        defaultPage={2}
        effect="scale"
        items={photos.map(tile)}
        arrows={false}
        indicators
      />
    </div>
  );
}
