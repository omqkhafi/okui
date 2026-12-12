import { Carousel } from "@/components/okui/carousel";

const photos = ["Dunes", "Forest", "Glacier", "Canyon", "Meadow", "Harbor"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// Next on the last slide goes round to the first, and a swipe back from the first reaches the last.
export default function CarouselLoopExample() {
  return (
    <div className="w-full max-w-md">
      <Carousel aria-label="Photos" loop items={photos.map(tile)} indicators />
    </div>
  );
}
