import { Rating } from "@/components/okui/rating";

// The stars are 16, 24 or 32 px. A small star keeps a press area of at least 24 px around it.
export default function RatingSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating size="sm" aria-label="Small" defaultValue={3} />
      <Rating aria-label="Default" defaultValue={3} />
      <Rating size="lg" aria-label="Large" defaultValue={3} />
    </div>
  );
}
