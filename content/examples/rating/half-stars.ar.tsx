import { Rating } from "@/components/okui/rating";

// `step={0.5}` splits every star in two: the first half of a star picks the half score, and each
// half is its own radio for the keyboard and a screen reader.
export default function RatingHalfStarsExample() {
  return <Rating aria-label="التقييم" step={0.5} defaultValue={3.5} showValue />;
}
