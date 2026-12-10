import { Carousel } from "@/components/okui/carousel";

const products = ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5", "Item 6", "Item 7", "Item 8"];

const tile = (name: string) => (
  <div className="flex aspect-video items-end rounded-(--ok-radius-surface) bg-linear-to-br from-muted to-accent p-4">
    <span className="text-lg font-semibold">{name}</span>
  </div>
);

// A page holds three slides: Next moves three, and each dot stands for three.
export default function CarouselPagesExample() {
  return (
    <div className="w-full max-w-2xl">
      <Carousel
        aria-label="Products"
        perView={3}
        slidesPerPage={3}
        gap="sm"
        items={products.map(tile)}
        indicators
      />
    </div>
  );
}
