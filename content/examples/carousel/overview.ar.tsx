import { Carousel } from "@/components/okui/carousel";
import { useOutcome } from "@/docs/outcome"; // @outcome

const photos = ["الكثبان", "الغابة", "النهر الجليدي", "الوادي", "المرج", "الميناء"];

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
        onPageChange={(page) => outcome(page, "الشريحة")} // @outcome
        aria-label="الصور"
        items={photos.map(tile)}
        indicators
      />
    </div>
  );
}
