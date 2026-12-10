import { Rating } from "@/components/okui/rating";

// `deselectable` lets a press on the checked star clear the score. Space on it, and 0, Delete or
// Backspace from the keyboard, do the same.
export default function RatingDeselectableExample() {
  return <Rating aria-label="التقييم" defaultValue={4} deselectable />;
}
