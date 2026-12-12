import { Rating } from "@/components/okui/rating";

// A read-only rating shows any score, such as an average of 3.7, with the last star filled to
// that share. It is one image for a screen reader, named by the score.
export default function RatingReadOnlyExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating readOnly value={4.8} aria-label="عمر البطارية" />
      <Rating readOnly value={3.7} aria-label="الكاميرا" />
      <Rating readOnly value={2.2} aria-label="السعر" />
    </div>
  );
}
