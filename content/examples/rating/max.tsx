import { Rating } from "@/components/okui/rating";

// `max` is the number of stars. `loop` lets the arrow keys wrap from the last star to the first.
export default function RatingMaxExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Rating aria-label="Difficulty" max={3} defaultValue={2} />
      <Rating
        aria-label="Likelihood to recommend"
        max={10}
        loop
        defaultValue={7}
        size="sm"
        showValue="max"
      />
    </div>
  );
}
