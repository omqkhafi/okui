import { Carousel } from "@/components/okui/carousel";
import { useOutcome } from "@/docs/outcome"; // @outcome

const photos = ["Dunes", "Forest", "Glacier", "Canyon", "Meadow", "Harbor"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

export default function CarouselOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-md">
      <Carousel
        onPageChange={(page) => outcome(page, "Slide")} // @outcome
        aria-label="Photos"
        items={photos.map(tile)}
        indicators
      />
    </div>
  );
}
