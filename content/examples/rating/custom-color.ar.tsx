import { Rating } from "@/components/okui/rating";

// A color of your own is one token on the root: `--ok-rating-fill` for a filled star and
// `--ok-rating-empty` for an empty one.
export default function RatingCustomColorExample() {
  return (
    <Rating
      aria-label="التقييم"
      defaultValue={3}
      className="[--ok-rating-fill:var(--color-amber-500)] [--ok-rating-empty:var(--color-amber-700)] dark:[--ok-rating-empty:var(--color-amber-300)]"
    />
  );
}
