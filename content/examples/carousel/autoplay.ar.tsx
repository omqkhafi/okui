import { Carousel } from "@/components/okui/carousel";
import { useOutcome } from "@/docs/outcome"; // @outcome

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// It rotates every four seconds. Hovering or moving focus inside stops it, as the pattern asks.
export default function CarouselAutoplayExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-md">
      <Carousel
        onPlayingChange={(playing, details) => outcome(playing, details.reason)} // @outcome
        aria-label="الصور"
        loop
        defaultPlaying
        interval={4000}
        items={photos.map(tile)}
        indicators
        playToggle
      />
    </div>
  );
}
