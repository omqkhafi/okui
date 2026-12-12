import { Rating } from "@/components/okui/rating";

// A function as `children` draws each star from its state: `index` (from 1), `fill` (0 to 1),
// `checked` and `highlighted`. It fills the star's box, `size` tall and wide, and the radios that
// pick the score sit over it, so it needs no events.
export default function RatingCustomDrawingExample() {
  return (
    <Rating
      aria-label="How likely are you to recommend us?"
      size="lg"
      className="gap-1"
      defaultValue={4}
    >
      {({ index, fill }) => (
        <span
          className={
            fill >= 1
              ? "grid size-full place-items-center rounded-(--ok-radius-control) bg-primary text-sm font-medium text-primary-foreground"
              : "grid size-full place-items-center rounded-(--ok-radius-control) border border-(--border-strong) text-sm font-medium text-muted-foreground"
          }
        >
          {index}
        </span>
      )}
    </Rating>
  );
}
