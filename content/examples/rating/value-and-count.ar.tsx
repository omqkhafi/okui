import { Rating } from "@/components/okui/rating";

// `showValue` writes the score beside the stars, `"max"` with the maximum, and `count` writes the
// number of ratings it comes from. The score is for the eyes; a screen reader hears the stars.
export default function RatingValueAndCountExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating readOnly value={4.5} aria-label="التقييمات" showValue />
      <Rating readOnly value={4.5} aria-label="التقييمات" showValue="max" count={1284} />
      <Rating readOnly value={3.7} aria-label="التقييمات" count={1} />
      <Rating
        readOnly
        value={4.2}
        aria-label="التقييمات"
        showValue
        text="لم يقيّمه أحد ممن تعرفهم بعد"
      />
    </div>
  );
}
