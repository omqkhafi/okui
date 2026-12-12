import {
  Carousel,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/okui/carousel";

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// The parts in a layout of your own: the arrows beside the slides, and the dots under them.
export default function CarouselComposeExample() {
  return (
    <Carousel aria-label="الصور" className="w-full max-w-lg">
      <div className="flex items-center gap-2">
        <CarouselPrevious />
        <CarouselViewport className="flex-1">
          <CarouselContent>
            {photos.map((name) => (
              <CarouselItem key={name}>{tile(name)}</CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext />
      </div>
      <CarouselIndicators count={photos.length} />
    </Carousel>
  );
}
